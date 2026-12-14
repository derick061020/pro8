# Optimización del facturador — rama `optimizacion-facturador`

**Proyecto:** `/root/wpro9.uio.la` (Facturador PRO 9)
**Rama:** `optimizacion-facturador`, local, creada desde `main` @ `ba096e8e7` el 2026-10-01
**Servidor:** GCP e2-medium (2 vCPU compartidas / 4 GB), 12 tenants (demo + carga01…11)
**Base de los hallazgos:** [`hallazgos-carga-wpro9-2026-09-30.md`](hallazgos-carga-wpro9-2026-09-30.md)

Regla de trabajo: **una optimización por commit**, cada una medida con el mismo banco de pruebas.

## Cómo se mide

Script: [`bench.sh`](bench.sh). Resultados crudos en `bench/resultados.jsonl` y logs en `bench/<etiqueta>.log`.

- **Carga:** 3 tenants × 2 boletas/min, repartidas (`STAGGER=1`), durante 5 min, vía `POST /api/documents`. Son ~36 boletas por corrida, contando las 3 pruebas de humo.
- La carga es **moderada a propósito**: así no se agotan los créditos de CPU de la e2-medium y la métrica es comparable entre corridas.
- **Métrica principal: CPU·s por boleta.** Es el delta de `usage_usec` del cgroup de los contenedores `fpm` y `mariadb` dividido por las boletas emitidas. Incluye también los logins y consultas del `setup()` de k6, iguales en todas las corridas.
- **Métricas secundarias:** latencia mediana, p95 y máxima, y % de éxito.
- **Qué no se ve en estas cifras:** el envío a SUNAT **beta** es síncrono y suma ~0.6–1 s de red a cada boleta, pero no consume CPU.

## Resumen

| # | Commit | Optimización | CPU·s/boleta (fpm + db) | Mediana | p95 |
|---|---|---|---:|---:|---:|
| 1 | `988902bb8` | Crontab propio sin `tenancy:run schedule:run` | *(medido aparte, ver detalle)* | — | — |
| 0 | `ba096e8e7` + commit 1 | **Línea base** | **2.44** (2.01 + 0.43) | 2.97 s | 4.18 s |
| 2 | `dacbe928e` | Habilitar OPcache en php-fpm | **1.50** (1.19 + 0.31) · **−39 %** | 2.06 s | 2.78 s |
| 3 | `3a81d93c3` | Quitar el `Mpdf` descartado | −7.6 ms/PDF *(micro)* | — | — |
| 4 | `d44617cbe` | Memoizar el QR | −9 a −26 ms/boleta *(micro)* | — | — |
| 5 | `c3c2fa60e` | Cachear la existencia de `offline_machines` | −0.7 ms/doc *(micro)* | — | — |
| 6 | `b945abe46` | Prefijo de Redis sin JOIN | −1.0 ms/petición *(micro)* | — | — |
| 7 | `a24bbd507` | Correo sin `hasTable` y con 5 columnas | −1.2 ms/petición *(micro)* | — | — |
| 8 | `1fa345597` | `LockedTenant` lee 1 columna | −1.2 ms/petición *(micro)* | — | — |
| 9 | `23b77a6d5` | Pool de php-fpm: 10 hijos (antes 5) | *(ráfaga)* 2.10 contra 2.22 | **10.39 s** contra 12.15 s | **12.33 s** contra 15.97 s (−23 %) |
| 10 | `5dd7abd71` | `SessionLifetimeHelper`: 1 GET a Redis en vez de 2 | −0.17 ms/petición *(micro)* | — | — |
| M | `d099862e2` | **Merge de `perf/emision-concurrente`** (rama del equipo) | **1.09** (0.91 + 0.19) · **−55 % contra la base** | 1.62 s | 17.3 s ¹ |
| 3–8 | acumulado | Medición conjunta en el banco de pruebas | 1.70 (1.33 + 0.37) · *dentro del ruido* | 2.26 s | 3.40 s |

---

## Detalle por commit

### Commit 1 — `988902bb8` perf(scheduler): crontab propio sin `tenancy:run schedule:run`

**Archivos:** `docker/scheduling/crontab` (nuevo). En `docker-compose.yml`, que no se versiona, se agrega al servicio `scheduling_1`:
```yaml
command: ["bash", "-c", "crontab /var/www/html/docker/scheduling/crontab && cron && php-fpm"]
```

**Problema:** el crontab de la imagen `rash07/scheduling:8.2` (2023) ejecutaba además `tenancy:run schedule:run`. Eso repetía el schedule completo una vez por tenant, aunque todas las tareas son de sistema y recorren los tenants por su cuenta. Con N tenants: (N+1) × 4 procesos PHP por minuto, corridas solapadas y tareas de usuario duplicadas u omitidas.

**Resultado:** medido antes de crear esta rama, con el banco de pruebas de los hallazgos (12 tenants).

| | Antes | Después |
|---|---:|---:|
| CPU de `scheduling` en reposo | 328 % | 4 % |
| Load average en reposo | 4.47 | 0.42 |
| 11 tenants × 1/min: éxito | 57 % | 100 % |
| 11 tenants × 1/min: p95 | 60 s | 14.4 s |
| Creación de un tenant | 50 → 165 s (crecía) | 50–57 s (constante) |

Detalle completo: hallazgos, secciones 2.6 y 4.c–4.d.

---

### Commit 2 — `dacbe928e` perf(php): habilitar OPcache en php-fpm

**Archivos:** `docker/php/opcache.ini` (nuevo). En `docker-compose.yml`, que no se versiona, se agrega al servicio `fpm_1`:
```yaml
- ./docker/php/opcache.ini:/usr/local/etc/php/conf.d/zz-opcache.ini:ro
```
Se aplica con `docker compose up -d --no-deps fpm_1`.

**Problema:** `opcache.so` viene en la imagen `rash07/php-fpm:8.2`, pero **no estaba habilitado** (`php -m` no lo listaba). Cada petición recompilaba ~15 400 archivos PHP de app, modules y vendor.

**Configuración:**
- 256 MB, 40 000 archivos, 32 MB de interned strings.
- `validate_timestamps=1` con `revalidate_freq=2`: los `git pull` sobre el volumen se toman en ≤ 2 s sin reiniciar php-fpm.
- Desactivado en CLI: cron y colas usan un proceso por comando y no lo aprovechan.

**Resultado:**

| | Base | OPcache | Cambio |
|---|---:|---:|---:|
| CPU php-fpm por boleta | 2.01 s | **1.19 s** | **−41 %** |
| CPU mariadb por boleta | 0.43 s | 0.31 s | −27 % |
| **CPU total por boleta** | **2.44 s** | **1.50 s** | **−39 %** |
| Mediana | 2.97 s | 2.06 s | −31 % |
| p95 | 4.18 s | 2.78 s | −33 % |
| Éxito | 100 % | 100 % | = |
| `GET /login` del tenant demo (2.ª petición) | ~1.3 s | 0.67 s | −48 % |

**Nota:** la primera petición después de reiniciar php-fpm tarda más (~13 s medidos), porque compila y llena la caché. Conviene "calentar" el servicio después de cada reinicio.

---

### Commits 3 a 8 — micro-optimizaciones de código

Cada una ahorra milisegundos, por debajo del ruido de una prueba de carga (±10 % entre corridas en la e2-medium). Por eso cada una se midió con un **micro-benchmark** directo (`php -r`, dentro del contenedor fpm, promedio de 20–100 repeticiones). Su efecto conjunto se midió con el banco de pruebas (ver *Acumulado 3–8*).

Corrida del banco de pruebas solo con el commit 3: `02_mpdf`, 1.66 CPU·s/boleta contra 1.50 de la corrida anterior. Quitar código no puede encarecer la boleta, así que es **ruido**: muestra el margen de variación de la máquina.

| # | Commit | Cambio | Archivos | Antes | Después | Frecuencia |
|---|---|---|---|---:|---:|---|
| 3 | `3a81d93c3` | No construir un `Mpdf` que se descarta en `createPdf()` y `previewPdf()` | `app/CoreFacturalo/Facturalo.php` | +7.6 ms | 0 | por PDF |
| 4 | `d44617cbe` | Memoizar el QR (texto + PNG) en la instancia de `Document` | `app/Models/Tenant/Document.php` | 8.6 ms por lectura × 2–4 lecturas | 1.ª lectura 8.6 ms, siguientes 0.21 ms | por boleta (ahorro ~9–26 ms) |
| 5 | `c3c2fa60e` | Cachear (solo positivo) la existencia de `offline_machines` | `modules/Sync/Models/OfflineMachine.php`, `app/Observers/DocumentObserver.php`, `Api/SaleNoteController.php` | 0.84 ms | 0.16 ms | por comprobante / nota de venta |
| 6 | `b945abe46` | Prefijo de Redis desde `CurrentHostname` (hyn), sin JOIN propio | `app/Providers/CacheServiceProvider.php` | 0.98 ms | 0 | **por petición web** |
| 7 | `a24bbd507` | Correo: sin `hasTable` y solo 5 columnas | `app/Providers/AppServiceProvider.php` | 1.91 ms | 0.71 ms | **por petición** (web y CLI) |
| 8 | `1fa345597` | `LockedTenant`: `select('locked_tenant')` en vez de la fila de ~250 columnas | `app/Http/Middleware/LockedTenant.php` | 1.95 ms | 0.74 ms | **por petición del API** |

**Verificaciones funcionales:**
- **QR (4):** sobre la boleta real BB01-194 de carga01 el resultado es idéntico al del código original; si cambia el hash, el QR se regenera; `qr_memo` no aparece entre los atributos del modelo, así que no se guarda en la base.
- **Prefijo de caché (6):** los tenants, el dominio del sistema y `/api/login` responden 200, y las claves nuevas en Redis llevan el prefijo `tenancy_carga01`.
- **Correo (7):** `config('mail.*')` queda igual que antes. En este servidor el correo del sistema está vacío y cae a los valores por defecto, igual que antes del cambio.
- **LockedTenant (8):** devuelve el mismo `isLockedTenant()`, y `/api/document/series` responde 200 a través del middleware.

**Ahorro por boleta emitida vía API:**
- Por la boleta: 7.6 (mPDF) + ~9–26 (QR) + 0.7 (offline_machines) ≈ **17–34 ms**.
- Por cada petición del flujo (login, series, clientes, ítems, emisión): ~1 + 1.2 + 1.2 ≈ **3.4 ms** más.

**Acumulado 3–8 en el banco de pruebas** (`03_micro_3a8`): 1.70 CPU·s/boleta, mediana 2.26 s, p95 3.40 s. Es igual a la corrida `02_mpdf` (1.66) y algo más que la de OPcache (1.50).

El ahorro esperado, ~20–35 ms sobre ~1 500 ms (1–2 %), **es menor que la variación natural de la máquina** (±10 %), así que el banco de pruebas no puede mostrarlo. Hay además un posible efecto de crecimiento de datos: cada corrida suma ~35 boletas a los mismos tenants. **La evidencia válida de estos commits son los micro-benchmarks** de la tabla de arriba.

---

### Commit 9 — `23b77a6d5` perf(php): pool de php-fpm con 10 hijos en lugar de 5

**Archivos:** `docker/php/zz-pool.conf` (nuevo). En `docker-compose.yml`, que no se versiona, se agrega al servicio `fpm_1`:
```yaml
- ./docker/php/zz-pool.conf:/usr/local/etc/php-fpm.d/zz-pool.conf:ro
```

**Problema:** la imagen trae `pm.max_children = 5`. Cada emisión mantiene su proceso ocupado ~1 s esperando la respuesta de SUNAT, que es red y no CPU. Con 6 o más emisiones simultáneas, el resto hace cola aunque haya CPU libre.

**Configuración:** `max_children=10`, `start_servers=3`, `min/max_spare=2/5`, `max_requests=500` (recicla procesos para acotar fugas de mPDF). Cada hijo ocupa ~80 MB con OPcache, así que 10 hijos son ≈ 0.8–1.2 GB en el peor caso. En reposo fpm queda en 102 MB y el sistema con 2 GB disponibles.

**Resultado:** prueba en **ráfaga** (`stagger=0`): 11 tenants × 1 boleta/min, todos emitiendo en el mismo segundo, 5 min.

| | 5 hijos (`04a`) | 10 hijos (`04b`) | Cambio |
|---|---:|---:|---:|
| Mediana | 12.15 s | **10.39 s** | −14 % |
| p95 | 15.97 s | **12.33 s** | **−23 %** |
| Máximo | 17.08 s | 12.88 s | −25 % |
| Éxito | 100 % | 100 % | = |
| CPU·s por boleta | 2.22 | 2.10 | (ruido) |

**Lectura:** la ganancia es moderada porque en una ráfaga de 11 la CPU (2 vCPU) sigue siendo el límite. Lo que se elimina es la espera en cola mientras otros procesos esperan a SUNAT. Con carga repartida, la diferencia es menor.

---

### Commit 10 — `5dd7abd71` perf(session): un solo GET a Redis para la duración de sesión

**Archivo:** `modules/LevelAccess/Helpers/SessionLifetimeHelper.php`

**Problema:** `getSessionLifetime()` corre en cada petición web (desde `AppServiceProvider::boot`) y hacía `Cache::has()` seguido de `Cache::get()`, es decir dos idas y vueltas a Redis.

**Cambio:** un solo `get()` con chequeo de `null`. `Cache::has()` ya equivale a `get() !== null`, así que el comportamiento es el mismo.

**Resultado:** 0.29 ms → 0.12 ms por petición (micro-benchmark de 200 repeticiones). `carga01/login` responde 200.

---

## Resultado final: capacidad de la máquina antes y después

Mismas pruebas de capacidad que en los hallazgos (sección 2.11): 11 tenants, emisiones repartidas (`STAGGER=1`), 10 min, en la misma e2-medium.

### 22 boletas/min (11 × 2/min)

| | Antes (30-sep, solo cron corregido) | **Después (commits 1–10)** |
|---|---:|---:|
| Éxito | 100 % | **100 %** |
| Mediana | 2.66 s | **1.98 s** |
| p90 / p95 | 25.9 s / 28.3 s | **— / 3.83 s** |
| Máximo | 36.0 s | **6.27 s** |
| Comportamiento | Bien ~6 min; después la CPU de fpm salta de ~50 % a ~290 % y la latencia se dispara | **Estable los 10 min** (fpm 28–56 %; sube en el último minuto) |
| CPU·s por boleta | — | 1.56 |
| RAM disponible mín. | 1 334 MB | 2 001 MB |

→ **22 boletas/min pasa de "solo picos cortos" a "sostenido seguro".**

### 33 boletas/min (11 × 3/min)

| | Antes | **Después** |
|---|---:|---:|
| Éxito (≤ 60 s) | 62.5 % | **76.3 %** |
| Mediana | 44.8 s | **30.2 s** |
| p95 | 60 s | 60 s |
| Minutos a ritmo completo (≥ 32 firmadas/min) | ~1 | **~3** (19:37–19:39: 25, 33, 32) |
| Después de agotar los créditos de CPU | 19–25 firmadas/min | 19–26 firmadas/min |

Boletas firmadas por minuto en el servidor (después):

| 19:37 | 19:38 | 19:39 | 19:40 | 19:41 | 19:42 | 19:43 | 19:44 | 19:45 | 19:46 | 19:47 |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 25 | **33** | **32** | 26 | 23 | 25 | 19 | 26 | 22 | 21 | 24 |

→ 33/min **sigue sin ser sostenible** en esta máquina: aguanta ~3 min y, al agotar los créditos de CPU de la e2-medium (núcleo compartido), vuelve a ~23/min. El límite sostenido después de los créditos **no cambió**: lo fija el tipo de máquina, no el código.

### Capacidad actualizada (e2-medium, 2 vCPU compartidas / 4 GB)

| Régimen | Antes | **Después** |
|---|---:|---:|
| Seguro sostenido | ~16 boletas/min | **~22 boletas/min** (medido 10 min estable, p95 3.8 s) |
| Pico corto | ~22/min (≤ ~5 min) | **~33/min (≤ ~3 min)** |
| Colapso | > 22 sostenido | > ~23–25 sostenido una vez agotados los créditos |

**Regla por tenant:** 22 ÷ N boletas/min sostenido; 33 ÷ N en picos de ≤ 3 min. Con el mínimo de 3/min por tenant, la máquina actual pasa de **5 a 7 tenants**.

> Las columnas de máquinas más grandes de la tabla de capacidad (`capacidad_wpro9.xlsx`) se pueden recalcular cambiando en la hoja *Supuestos* la capacidad de la e2-medium de 16 a 22 y las demás en proporción (~1.4×). **Siguen sin estar medidas**: hay que validarlas con k6 en esas máquinas.

## Pendientes (fuera de esta rama)

1. **Seguridad, urgente:** `APP_ENV=local` deja expuesta la ruta `/_dusk/login/{id}` (login como cualquier usuario sin contraseña) y desactiva la verificación SSL del WhatsAppBot. Hay que cambiar `.env` a `APP_ENV=production` y correr `php artisan config:cache`. Está esperando confirmación.
2. **`docker-compose.yml` no se versiona:** los montajes de los commits 1, 2 y 9 hay que replicarlos a mano en cada servidor (están descritos en cada commit).
3. La rama remota `perf/emision-concurrente` (PDF y SUNAT fuera de la transacción, menos consultas por comprobante) **complementa** esta rama sin superponerse. Al integrarla conviene repetir `bench.sh`.
4. `route:cache` no es viable sin refactorizar: las rutas dependen del host del tenant (`CurrentHostname`).

---

## Merge de `perf/emision-concurrente` — commit `d099862e2`

> Resultados **solo de este servidor** (wpro9.uio.la, e2-medium). Las mediciones de otros servidores van en archivos aparte.

**Qué se integró:** los 10 commits del equipo (Cristian Vega, 29–30 sep). Ninguno estaba en `main`; incluye `perf/n1-consultas`.
- PDF y envío a SUNAT fuera de la transacción;
- ~480 consultas menos por comprobante;
- bloqueo por serie correcto;
- contador de documentos fuera de la transacción;
- kardex sin deadlocks;
- token de PSE reutilizado;
- `API_RATE_LIMIT` configurable;
- log de emisiones lentas;
- N+1 en listados (208 archivos).

**El merge salió limpio**, sin conflictos con los commits 1–10, aunque comparten `Facturalo.php`, `Document.php` y `DocumentObserver.php`. Se verificó que las optimizaciones propias siguen presentes.

**Pasos de despliegue que hizo falta aplicar:**
1. `php artisan config:cache`: la rama agrega `tenant.api_rate_limit`, `emission_slow_log_ms` y `pse_timeout`. Con la configuración cacheada se habrían leído como `null`.
2. `php artisan tenancy:migrate`: índice `documents_correlative_index`, verificado en los 14 tenants. También se aplicaron migraciones de tenant pendientes desde `main`.
3. Verificación funcional: emisión 5/5; cada boleta tiene XML firmado, PDF y CDR de SUNAT, aunque el envío ahora ocurre fuera de la transacción.

**Resultados:**

| Prueba | Base | Commits 1–10 | **+ perf/emision-concurrente** |
|---|---:|---:|---:|
| CPU·s/boleta (banco 3×2) | 2.44 | 1.50–1.70 | **1.09** |
| CPU mariadb/boleta | 0.43 | 0.31–0.37 | **0.19** |
| Ráfaga 11×1: mediana / p95 | 12.15 / 15.97 s ² | 10.39 / 12.33 s | **8.38 / 9.80 s** |
| 22/min (10 min): éxito / p95 | se degradaba a los ~6 min (p95 28 s) | 100 % / 3.83 s | **100 % / 2.10 s** |
| 33/min (10 min): éxito / mediana | 62.5 % / 44.8 s | 76.3 % / 30.2 s | **100 % / 1.74 s** (p95 21 s) |
| 33/min: minutos a ritmo completo | ~1 | ~3 | **~6** |

¹ En el banco hubo 2 boletas lentas (33 s) con una mediana de 1.6 s. Probablemente es la espera de SUNAT beta, que ahora ocurre fuera de la transacción. No se repitió en las pruebas siguientes: 22/min dio p95 2.1 s.
² La ráfaga "base" se midió con OPcache y 5 hijos (`04a`).

**Escalera** (11 tenants repartidos, 4 min por escalón, sin pausa):

| Carga pedida | Éxito | Mediana | p95 | Firmadas/min en el servidor |
|---:|---:|---:|---:|---|
| 33/min | **100 %** | **1.46 s** | **1.86 s** | 33, 33, 33, 32 |
| 38.5/min | 100 % | 15.96 s | 38.58 s | 25–38 (satura) |
| 44/min | 93.2 % | 38.63 s | 60 s | 28–31 |
| 55/min | 66.4 % | 40.50 s | 60 s | 27–33 |

Los minutos con 8–10 firmadas (21:34–35 y 21:41) corresponden al `setup()` de k6 entre escalones (login en 11 tenants), no al servidor.

### Capacidad final de este servidor (e2-medium, 2 vCPU compartidas / 4 GB)

| Régimen | Original | Commits 1–10 | **+ perf/emision-concurrente** |
|---|---:|---:|---:|
| Seguro sostenido | ~16/min | ~22/min | **~25/min** (90 % de las ~28 que mantiene tras agotar créditos) |
| Probado estable 10 min | 16.5/min | 22/min (p95 3.8 s) | **22/min (p95 2.1 s)**; 33/min con 100 % de éxito pero p95 21 s |
| Pico corto | ~22/min (~5 min) | ~33/min (~3 min) | **~33/min (~6 min)** |
| Techo de procesamiento | ~23/min | ~23/min | **~28–33/min** |
| Tenants a 3/min | 5 | 7 | **8** |

Tabla por tenant actualizada: `capacidad_wpro9.xlsx`.
