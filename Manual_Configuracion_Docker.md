# Manual de configuración Docker — servidor de producción

**Qué cubre:**
- los cambios de configuración de MariaDB, PHP-FPM, OPcache, Redis, supervisor y scheduling;
- qué hace cada parte del nuevo `docker-compose.yml`;
- la fórmula para calcular cada valor según el servidor;
- cómo actualizar el sistema ahora que **las rutas se cachean** ([sección 7](#7-actualizar-el-sistema-git-pull-con-rutas-cacheadas)).

**Ejemplo de valores:** servidor de 16 vCPU / 30 GB de RAM. Para otro tamaño, ver la [sección 6](#6-fórmulas-para-calcular-cada-valor).

---

## 0. Marcadores usados en este manual

El manual no usa los nombres reales de ningún servidor. Donde aparezcan estos marcadores, hay que reemplazarlos por los valores que ya usa la instalación:

| Marcador | Qué es | Ejemplo |
|---|---|---|
| `{N}` | Número de la instalación: sufijo de servicios y volúmenes | `11` → servicio `fpm_11`, volumen `mysqldata11` |
| `{NOMBRE}` | Dominio con guiones bajos, usado en `container_name` | `midominio_com` → contenedor `fpm_midominio_com` |
| `{DOMINIO}` | Dominio de la instalación | `midominio.com` |

En un servidor que ya está funcionando **no hay que renombrar nada**: se mantienen los nombres de servicios, contenedores y volúmenes que ya tiene. Lo nuevo son los archivos de configuración y los parámetros de cada servicio.

Los comandos usan `docker compose exec <servicio>` y se ejecutan desde la carpeta del proyecto. Con el nombre del contenedor también funcionan: `docker exec fpm_{NOMBRE} …`.

---

## 1. Resumen de cambios

| Componente | Antes (valores por defecto de la imagen) | Ahora (ejemplo 16 vCPU / 30 GB) |
|---|---|---|
| MariaDB: caché InnoDB | `innodb_buffer_pool_size` 128 MB | **8 GB** |
| MariaDB: redo log | `innodb_log_file_size` 96 MB | **2 GB** |
| MariaDB: tablas temporales en memoria | 16 MB | **64 MB** |
| MariaDB: log de consultas lentas | apagado | **encendido, > 2 s** |
| PHP-FPM: procesos | `pm.max_children = 5` | **96** (`zz-pool.conf`) |
| PHP-FPM: OPcache | apagado o con valores mínimos | **384 MB**, 30 000 archivos |
| PHP-FPM: `memory_limit` | 128 MB | **1024 MB** |
| PHP CLI (cron y colas): OPcache | apagado | **encendido, con caché en disco** |
| PHP CLI: `memory_limit` | 128 MB | **512 MB** |
| Redis | sin límite de memoria y sin persistencia | **512 MB**, AOF, `noeviction` |
| scheduling / supervisor | sin límites, compiten con la web | **CPU y RAM limitadas** |
| Logs de Docker | crecen sin límite | **rotación: 3 × 10 MB por contenedor** |
| Rutas de Laravel | se cargaban ~100 archivos de rutas en cada petición | **`route:cache`** (un solo archivo compilado) |

---

## 2. Archivos nuevos y en qué servicio se montan

Todas las rutas son relativas a la carpeta del proyecto en el servidor, donde están `docker-compose.yml` y `artisan`.

| Archivo en el proyecto | Servicio | Ruta dentro del contenedor |
|---|---|---|
| `docker-config/mariadb/custom.cnf` | `mariadb_{N}` | `/etc/mysql/conf.d/custom.cnf` |
| `docker-config/php/zz-opcache.ini` | `fpm_{N}` | `/usr/local/etc/php/conf.d/zz-opcache.ini` |
| `docker-config/php/zz-pool.conf` | `fpm_{N}` | `/usr/local/etc/php-fpm.d/zz-pool.conf` |
| `docker-config/php/zz-opcache-cli.ini` | `scheduling_{N}`, `supervisor_{N}` | `/usr/local/etc/php/conf.d/zz-opcache-cli.ini` |
| `supervisor.conf` | `supervisor_{N}` | `/etc/supervisor/conf.d/supervisor.conf` |
| `centrifugo.json` (ya está en el repo) | `centrifugo_{N}` | `/centrifugo/centrifugo.json` |

El prefijo `zz-` hace que el archivo se cargue **después** de los `.ini`/`.conf` de la imagen, así que sus valores ganan.

Crear las carpetas:

```bash
cd /ruta/del/proyecto
mkdir -p docker-config/php docker-config/mariadb
# docker-config/ no está en .gitignore: se excluye solo en este servidor
echo "docker-config/" >> .git/info/exclude
```

---

## 3. Contenido de cada archivo

Los valores son los del ejemplo (16 vCPU / 30 GB). Cada uno se calcula con las fórmulas de la [sección 6](#6-fórmulas-para-calcular-cada-valor).

### 3.1 `docker-config/mariadb/custom.cnf` → MariaDB

```ini
[mysqld]
innodb_buffer_pool_size = 8G
innodb_log_file_size = 2G
tmp_table_size = 64M
max_heap_table_size = 64M
thread_cache_size = 16
key_buffer_size = 16M
slow_query_log = 1
slow_query_log_file = /var/lib/mysql/slow.log
long_query_time = 2
```

| Parámetro | Qué hace |
|---|---|
| `innodb_buffer_pool_size` | Mantiene en RAM los datos e índices de todas las bases de tenants. Es el cambio que más reduce la lectura de disco. |
| `innodb_log_file_size` | El redo log más grande hace menos checkpoints en ráfagas de escritura (emisiones, cierres de caja). |
| `tmp_table_size` / `max_heap_table_size` | Los `GROUP BY`/`ORDER BY` de los reportes se quedan en memoria en vez de ir a disco. Deben ser iguales porque MariaDB usa el menor de los dos. |
| `thread_cache_size` | Reutiliza hilos de conexión en lugar de crear uno por petición. |
| `key_buffer_size` | Solo sirve para tablas MyISAM, que casi no se usan, así que se deja bajo. |
| `slow_query_log`, `long_query_time` | Registra en `/var/lib/mysql/slow.log` las consultas de más de 2 s, para diagnóstico. |

> ⚠️ **`innodb_log_file_size`**: MariaDB 10.5 redimensiona el redo log al arrancar, pero necesita un apagado limpio. Reiniciar con `docker compose`, nunca con `kill`, y revisar `docker compose logs mariadb_{N} --tail 50`.
>
> ⚠️ **`slow.log`** está dentro del volumen y crece sin límite. Para vaciarlo:
> `docker compose exec -T mariadb_{N} sh -c ': > /var/lib/mysql/slow.log'`

### 3.2 `docker-config/php/zz-opcache.ini` → PHP-FPM

```ini
; OPcache + limites PHP-FPM
; La memoria de OPcache es compartida: se amortiza entre todos los workers.
opcache.enable=1
opcache.memory_consumption=384
opcache.interned_strings_buffer=32
opcache.max_accelerated_files=30000
opcache.validate_timestamps=1
opcache.revalidate_freq=10
opcache.save_comments=1
memory_limit=1024M
```

| Parámetro | Qué hace |
|---|---|
| `opcache.memory_consumption` | Memoria compartida (MB) donde se guarda el código PHP ya compilado. Es **una sola** para todos los procesos. |
| `opcache.interned_strings_buffer` | Guarda una sola vez los strings repetidos (nombres de clases, métodos, claves). |
| `opcache.max_accelerated_files` | Cantidad máxima de archivos PHP en caché. |
| `opcache.validate_timestamps=1` + `revalidate_freq=10` | Cada 10 s comprueba si los archivos cambiaron, así un `git pull` se aplica sin reiniciar. |
| `opcache.save_comments=1` | Conserva los docblocks, que Laravel y algunas librerías leen. |
| `memory_limit` | Tope **por proceso** para reportes y PDFs grandes. No es el consumo normal. |

> Comprobar si la imagen ya carga la extensión: `docker compose exec -T fpm_{N} php -m | grep -i opcache`.
> Si **no** aparece `Zend OPcache`, agregar `zend_extension=opcache` como primera línea. Si ya aparece, no agregarla: sale el aviso *"already loaded"*.

### 3.3 `docker-config/php/zz-pool.conf` → PHP-FPM

```ini
[www]
pm = dynamic
pm.max_children = 96
pm.start_servers = 16
pm.min_spare_servers = 8
pm.max_spare_servers = 24
pm.max_requests = 500
```

| Parámetro | Qué hace |
|---|---|
| `pm.max_children` | Máximo de peticiones PHP atendidas a la vez. La imagen trae 5: con 6 emisiones simultáneas ya se forma cola. Cada emisión pasa ~1 s esperando a SUNAT, sin usar CPU, por eso se necesitan muchos más procesos que vCPU. |
| `pm.start_servers` | Procesos que arrancan con el contenedor. |
| `pm.min_spare_servers` / `pm.max_spare_servers` | Procesos libres que FPM mantiene listos para absorber picos. |
| `pm.max_requests` | Recicla cada proceso tras N peticiones, para acotar fugas de memoria (mPDF). |

### 3.4 `docker-config/php/zz-opcache-cli.ini` → scheduling y supervisor

```ini
; OPcache para contenedores CLI (supervisor / scheduling)
; En CLI cada proceso tiene su propia memoria, asi que se usa file_cache
; para reutilizar el bytecode entre procesos (workers con --max-jobs=1 y cron).
opcache.enable=1
opcache.enable_cli=1
opcache.file_cache=/tmp
opcache.file_cache_consistency_checks=1
opcache.memory_consumption=128
opcache.interned_strings_buffer=16
opcache.max_accelerated_files=30000
opcache.validate_timestamps=1
opcache.revalidate_freq=10
opcache.save_comments=1
memory_limit=512M
```

En CLI, OPcache se pierde cuando termina cada proceso: el cron que corre cada minuto y los workers con `--max-jobs=1` recompilaban todo el proyecto cada vez. Con `file_cache`, el código compilado queda en disco (`/tmp`) y lo reutiliza el siguiente proceso.

> ⚠️ `opcache.enable_cli=1` y `opcache.file_cache=/tmp` son obligatorios. Sin ellos OPcache sigue apagado en CLI y `file_cache_consistency_checks` no hace nada.

### 3.5 `supervisor.conf` → supervisor

Si no existe en el servidor, se crea desde el ejemplo del repo:

```bash
cp supervisor.conf.example supervisor.conf
```

Levanta 9 workers: 6 `fast` (colas `high,default`), 2 `reports` y 1 `backup`. El `mem_limit` del contenedor depende del número de workers (ver [6.4](#64-contenedores-scheduling-y-supervisor)).

---

## 4. El nuevo `docker-compose.yml`, servicio por servicio

```yaml
services:
    nginx_{N}:
        image: rash07/nginx
        container_name: nginx_{NOMBRE}
        working_dir: /var/www/html
        environment:
            VIRTUAL_HOST: {DOMINIO}, *.{DOMINIO}
        volumes:
            - ./:/var/www/html
            - /root/proxy/fpms/{DOMINIO}:/etc/nginx/sites-available
        restart: always
        logging:
            driver: json-file
            options:
                max-size: "10m"
                max-file: "3"
    fpm_{N}:
        image: buhola/php-fpm:8.2.1
        container_name: fpm_{NOMBRE}
        working_dir: /var/www/html
        volumes:
            - ./:/var/www/html
            - ./docker-config/php/zz-opcache.ini:/usr/local/etc/php/conf.d/zz-opcache.ini:ro
            - ./docker-config/php/zz-pool.conf:/usr/local/etc/php-fpm.d/zz-pool.conf:ro
        restart: always
        logging:
            driver: json-file
            options:
                max-size: "10m"
                max-file: "3"
    mariadb_{N}:
        image: mariadb:10.5.6
        container_name: mariadb_{NOMBRE}
        environment:
            - MYSQL_USER=${MYSQL_USER}
            - MYSQL_PASSWORD=${MYSQL_PASSWORD}
            - MYSQL_DATABASE=${MYSQL_DATABASE}
            - MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD}
            - MYSQL_PORT_HOST=${MYSQL_PORT_HOST}
        volumes:
            - mysqldata{N}:/var/lib/mysql
            - ./docker-config/mariadb/custom.cnf:/etc/mysql/conf.d/custom.cnf:ro
        ports:
            - "${MYSQL_PORT_HOST}:3306"
        restart: always
        logging:
            driver: json-file
            options:
                max-size: "10m"
                max-file: "3"
    redis_{N}:
        image: redis:alpine
        container_name: redis_{NOMBRE}
        command: redis-server --appendonly yes --maxmemory 512mb --maxmemory-policy noeviction
        volumes:
            - redisdata{N}:/data
        restart: always
        logging:
            driver: json-file
            options:
                max-size: "10m"
                max-file: "3"
    scheduling_{N}:
        image: buhola/scheduling:8.2.1
        container_name: scheduling_{NOMBRE}
        working_dir: /var/www/html
        cpu_shares: 256
        cpus: 0.75
        mem_limit: 768m
        volumes:
            - ./:/var/www/html
            - ./docker-config/php/zz-opcache-cli.ini:/usr/local/etc/php/conf.d/zz-opcache-cli.ini:ro
        restart: always
        logging:
            driver: json-file
            options:
                max-size: "10m"
                max-file: "3"
    supervisor_{N}:
        image: rash07/supervisor-php:8.2
        container_name: supervisor_{NOMBRE}
        working_dir: /var/www/html
        command: ["/usr/bin/supervisord", "-n", "-c", "/etc/supervisor/conf.d/supervisor.conf"]
        cpu_shares: 512
        cpus: 1.0
        mem_limit: 2g
        volumes:
            - ./:/var/www/html
            - ./supervisor.conf:/etc/supervisor/conf.d/supervisor.conf
            - ./docker-config/php/zz-opcache-cli.ini:/usr/local/etc/php/conf.d/zz-opcache-cli.ini:ro
        restart: always
        logging:
            driver: json-file
            options:
                max-size: "10m"
                max-file: "3"
    centrifugo_{N}:
        image: centrifugo/centrifugo:latest
        container_name: centrifugo_{NOMBRE}
        command: centrifugo -c /centrifugo/centrifugo.json
        volumes:
            - ./centrifugo.json:/centrifugo/centrifugo.json:ro
        environment:
            CENTRIFUGO_HTTP_API_KEY: ${CENTRIFUGO_API_KEY}
            VIRTUAL_HOST: ws.{DOMINIO}
        restart: always
        ports:
            - "${CENTRIFUGO_PORT_HOST}:8000"
        depends_on:
            - fpm_{N}
        logging:
            driver: json-file
            options:
                max-size: "10m"
                max-file: "3"

networks:
    default:
        name: proxynet
        external: true

volumes:
    redisdata{N}:
        driver: "local"
    mysqldata{N}:
        driver: "local"
```

> Los nombres de los volúmenes (`mysqldata{N}`, `redisdata{N}`) deben ser **los mismos que ya tiene el servidor**. Con un nombre distinto, Docker crea un volumen nuevo y vacío, y la base de datos parecería perdida.

### Qué hace cada servicio y qué cambió

**`nginx_{N}`** — Servidor web. Recibe las peticiones del dominio y de todos los subdominios de tenants (`*.{DOMINIO}`) a través del proxy (`VIRTUAL_HOST`) y pasa el PHP a `fpm_{N}`. Su configuración de sitio viene de `/root/proxy/fpms/{DOMINIO}`.
*Cambio:* solo la rotación de logs.

**`fpm_{N}`** — Ejecuta Laravel para cada petición web.
*Cambios:* imagen `buhola/php-fpm:8.2.1`, y monta `zz-opcache.ini` (OPcache y `memory_limit`) y `zz-pool.conf` (número de procesos). Es el cambio con más impacto en tiempos de respuesta y en la capacidad de emisiones simultáneas.

**`mariadb_{N}`** — Base de datos central y de todos los tenants. Los datos viven en el volumen `mysqldata{N}`, así que no se pierden al recrear el contenedor.
*Cambio:* monta `custom.cnf`.

**`redis_{N}`** — Caché, colas de Laravel y sesiones.
*Cambios en `command`:*
- `--appendonly yes`: persiste en disco, así los jobs encolados sobreviven a un reinicio.
- `--maxmemory 512mb`: tope de memoria.
- `--maxmemory-policy noeviction`: al llegar al tope **no borra claves**, para no perder jobs de la cola. A cambio, rechaza escrituras nuevas. Vigilar con `docker compose exec redis_{N} redis-cli info memory`.

**`scheduling_{N}`** — Cron que ejecuta `php artisan schedule:run` cada minuto.
*Cambios:* imagen `buhola/scheduling:8.2.1`, monta `zz-opcache-cli.ini` y tiene límites de CPU y RAM con prioridad baja (`cpu_shares: 256`).
El cron debe ejecutar **solo** `schedule:run`, porque cada tarea ya recorre los tenants. **No** agregar `tenancy:run schedule:run`: repite todo el schedule una vez por tenant y satura la CPU (ver `docker/scheduling/crontab`).

**`supervisor_{N}`** — Mantiene vivos los workers de colas (`queue:work`) definidos en `supervisor.conf`.
*Cambios:* monta `zz-opcache-cli.ini` y tiene límites de CPU y RAM con prioridad media (`cpu_shares: 512`).

**`centrifugo_{N}`** — WebSockets en tiempo real (`ws.{DOMINIO}`), usado por restaurante y notificaciones.
*Cambio:* solo la rotación de logs.
> Recomendación: fijar una versión en lugar de `latest`. Un `docker compose pull` puede saltar de versión mayor y romper el formato de `centrifugo.json`.

**Límites de CPU y RAM.** `scheduling` y `supervisor` tienen tope de CPU y RAM, y menor `cpu_shares`. Así un reporte pesado en cola o una tarea programada no le quita CPU a `fpm` ni a `mariadb`, que atienden a los usuarios. `fpm`, `mariadb` y `nginx` no tienen límite.

**`logging` en todos los servicios.** Cada contenedor guarda como máximo 3 archivos de 10 MB de log. Antes, los logs de Docker crecían hasta llenar el disco.

**`networks: proxynet` (externa).** Todos los contenedores se unen a la red del proxy inverso, que enruta los dominios por `VIRTUAL_HOST`.

---

## 5. Aplicar los cambios en el servidor

```bash
cd /ruta/del/proyecto

# 1. Respaldar el compose actual
cp docker-compose.yml docker-compose.yml.bak-$(date +%F)

# 2. Crear los archivos de docker-config/ (sección 3) con los valores calculados (sección 6)
#    y agregar al docker-compose.yml los volúmenes y parámetros nuevos (sección 4)

# 3. Validar la sintaxis
docker compose config -q

# 4. Recrear los contenedores (los volúmenes nuevos solo se leen al crear el contenedor;
#    un restart no basta)
docker compose up -d --force-recreate fpm_{N} scheduling_{N} supervisor_{N} redis_{N} nginx_{N} centrifugo_{N}

# 5. MariaDB al final y en horario de baja carga (redimensiona el redo log al arrancar)
docker compose up -d --force-recreate mariadb_{N}
docker compose logs mariadb_{N} --tail 50
```

Si después solo se edita el contenido de un archivo que ya está montado, basta con `docker compose restart <servicio>`.

### Verificación

```bash
# PHP-FPM: pool
docker compose exec fpm_{N} php-fpm -tt 2>&1 | grep -E "max_children|start_servers|max_requests"
# PHP-FPM: OPcache y memoria
docker compose exec fpm_{N} php -i | grep -E "opcache.memory_consumption|memory_limit"

# CLI: debe mostrar enable_cli => On y file_cache => /tmp
docker compose exec supervisor_{N} php -i | grep -E "opcache.enable_cli|opcache.file_cache "
docker compose exec scheduling_{N} php -i | grep -E "opcache.enable_cli|opcache.file_cache "

# MariaDB
docker compose exec mariadb_{N} mysql -uroot -p -e \
  "SHOW VARIABLES WHERE Variable_name IN ('innodb_buffer_pool_size','innodb_log_file_size','tmp_table_size','slow_query_log','long_query_time');"

# Redis
docker compose exec redis_{N} redis-cli config get 'maxmemory*'

# Workers
docker compose exec supervisor_{N} supervisorctl status

# Rutas cacheadas (debe existir el archivo)
docker compose exec fpm_{N} ls -la bootstrap/cache/routes-v7.php

# Consumo por contenedor
docker stats --no-stream
```

---

## 6. Fórmulas para calcular cada valor

Variables usadas:

| Variable | Qué es | Cómo obtenerla |
|---|---|---|
| **RAM** | RAM total del servidor (GB) | `free -g` |
| **vCPU** | Núcleos del servidor | `nproc` |
| **BP** | `innodb_buffer_pool_size` calculado (GB) | sección 6.1 |
| **ARCH** | Archivos PHP del proyecto | `find app modules vendor -name "*.php" \| wc -l` (hoy ~14 000) |
| **MEM_PROC** | RAM promedio de un proceso PHP-FPM (MB). Si aún no se puede medir, usar **150**. | comando abajo |
| **WORKERS** | Total de `numprocs` en `supervisor.conf` | hoy 9 |

Medir `MEM_PROC` con el sistema funcionando y con carga normal:

```bash
docker compose exec -T fpm_{N} sh -c 'for p in $(pgrep php-fpm); do grep VmRSS /proc/$p/status; done' \
  | awk '{s+=$2; n++} END {printf "%.0f MB promedio en %d procesos\n", s/n/1024, n}'
```

### 6.1 MariaDB (`custom.cnf`)

| Parámetro | Fórmula | Ejemplo 16 vCPU / 30 GB |
|---|---|---|
| `innodb_buffer_pool_size` | **BP = RAM × 0.27**, redondeado hacia abajo a GB enteros (mín. 1G). Si MariaDB está sola en el servidor: RAM × 0.70. | 30 × 0.27 = 8.1 → **8G** |
| `innodb_log_file_size` | **BP × 0.25** (mín. 256M, máx. 2G) | 8 × 0.25 = **2G** |
| `tmp_table_size` = `max_heap_table_size` | **RAM ≤ 4 GB → 16M; ≤ 16 GB → 32M; > 16 GB → 64M** (se puede crear una por consulta concurrente, por eso no se sube más) | **64M** |
| `thread_cache_size` | **= vCPU** (mín. 8) | **16** |
| `key_buffer_size` | Fijo **16M** (solo MyISAM) | 16M |
| `long_query_time` | Fijo **2** (segundos) | 2 |

### 6.2 OPcache de PHP-FPM (`zz-opcache.ini`)

| Parámetro | Fórmula | Ejemplo |
|---|---|---|
| `opcache.memory_consumption` | **ARCH × 0.02 MB**, redondeado hacia arriba al múltiplo de 128 (mín. 256) | 14 000 × 0.02 = 280 → **384** |
| `opcache.interned_strings_buffer` | **memory_consumption ÷ 12**, redondeado a 16 o 32 | 384 ÷ 12 = 32 → **32** |
| `opcache.max_accelerated_files` | **ARCH × 2**, redondeado a miles (mín. 30 000) | 28 000 → **30000** |
| `opcache.revalidate_freq` | Fijo **10** (segundos que tarda en verse un `git pull`) | 10 |
| `memory_limit` | Fijo **1024M** (lo necesita el reporte o PDF más pesado; no es consumo normal) | 1024M |

Comprobar después de unos días de uso si OPcache se quedó corto: si el porcentaje de `used_memory` pasa del 90 %, o `num_cached_scripts` está cerca de `max_accelerated_files`, subir el valor un escalón. Los datos de OPcache de FPM solo se ven desde una petición web (`opcache_get_status()`), no con `php -r` en el contenedor.

### 6.3 Pool de PHP-FPM (`zz-pool.conf`)

| Parámetro | Fórmula | Ejemplo |
|---|---|---|
| Memoria reservada (**RES**) | **RAM × 0.15** (mín. 1.5 GB): SO, Redis, nginx, colas y cron | 30 × 0.15 = 4.5 GB |
| `pm.max_children` | **mín( (RAM − BP − RES) × 1024 ÷ MEM_PROC ,  vCPU × 6 )** | mín( 17.5 × 1024 ÷ 150 = 119 , 96 ) = **96** |
| `pm.start_servers` | **= vCPU** (mín. 2) | **16** |
| `pm.min_spare_servers` | **vCPU ÷ 2** (mín. 1) | **8** |
| `pm.max_spare_servers` | **vCPU × 1.5** (mín. 3) | **24** |
| `pm.max_requests` | Fijo **500** | 500 |

La primera parte de `max_children` es el límite por memoria; `vCPU × 6` es el límite por CPU. Se toma el menor. El ×6 sale de que cada emisión pasa la mayor parte del tiempo esperando a SUNAT: unos 6 procesos ocupan una vCPU.

> Si aparece *OOM* en `dmesg` o el servidor empieza a usar swap, medir de nuevo `MEM_PROC` y recalcular.

### 6.4 Contenedores scheduling y supervisor

| Parámetro | Fórmula | Ejemplo |
|---|---|---|
| `memory_limit` CLI (`zz-opcache-cli.ini`) | Fijo **512M** | 512M |
| `opcache.memory_consumption` CLI | Fijo **128** (cada proceso tiene la suya) | 128 |
| supervisor `mem_limit` | **WORKERS × 200 MB + 200 MB**, redondeado hacia arriba a 256 MB | 9 × 200 + 200 = 2000 → **2g** |
| supervisor `cpus` | **vCPU × 0.0625** (mín. 0.5) | 16 × 0.0625 = **1.0** |
| supervisor `cpu_shares` | Fijo **512** (la mitad de prioridad que fpm/mariadb, que tienen 1024) | 512 |
| scheduling `mem_limit` | **memory_limit CLI + 256 MB** | 512 + 256 = **768m** |
| scheduling `cpus` | **supervisor cpus × 0.75** (mín. 0.5) | **0.75** |
| scheduling `cpu_shares` | Fijo **256** (prioridad baja) | 256 |

### 6.5 Redis

| Parámetro | Fórmula | Ejemplo |
|---|---|---|
| `--maxmemory` | **pico de uso × 2**, mín. 256mb. Pico: `docker compose exec -T redis_{N} redis-cli info memory \| grep used_memory_peak_human`. Sin datos, usar 512mb. | **512mb** |

### 6.6 Tabla resumen calculada

Valores que salen de las fórmulas, con MEM_PROC = 150 MB y ARCH ≈ 14 000:

| Servidor | BP | log_file | tmp_table | thread_cache | max_children | start / min / max spare | supervisor cpus / mem | scheduling cpus / mem |
|---|---|---|---|---|---|---|---|---|
| 2 vCPU / 4 GB | 1G | 256M | 16M | 8 | 10 | 2 / 1 / 3 | 0.5 / 2g | 0.5 / 768m |
| 4 vCPU / 8 GB | 2G | 512M | 32M | 8 | 24 | 4 / 2 / 6 | 0.5 / 2g | 0.5 / 768m |
| 8 vCPU / 16 GB | 4G | 1G | 32M | 8 | 48 | 8 / 4 / 12 | 0.5 / 2g | 0.5 / 768m |
| 16 vCPU / 30 GB | 8G | 2G | 64M | 16 | 96 | 16 / 8 / 24 | 1.0 / 2g | 0.75 / 768m |

> En servidores de 4 GB, con 9 workers el `mem_limit` de supervisor (2g) se come la mitad de la RAM. Ahí conviene bajar los workers `fast` en `supervisor.conf` (por ejemplo a 3) y recalcular.

### Uso de memoria estimado (ejemplo 30 GB)

| Componente | Normal | Peor caso razonable |
|---|---|---|
| MariaDB (BP + conexiones) | ~9 GB | ~10 GB |
| PHP-FPM (max_children × MEM_PROC + OPcache) | ~8 GB | ~14 GB |
| supervisor (tope) | ~1 GB | 2 GB |
| scheduling (tope) | ~0.3 GB | 0.75 GB |
| Redis (tope) | — | 0.5 GB |
| SO, nginx, centrifugo | ~1.5 GB | ~2 GB |
| **Total** | **~20 GB** | **~29 GB** |

---

## 7. Actualizar el sistema (`git pull`) con rutas cacheadas

### Qué cambió

Antes, las rutas de los tenants se registraban con `Route::domain(<dominio del tenant>)`: dependían del host de cada petición y Laravel cargaba los ~100 archivos de rutas (web, api y módulos) **en cada petición**. Por eso no se podía usar `route:cache`.

Ahora las rutas ya no dependen del host:
- Las rutas del tenant van dentro del middleware `tenant.required`, que responde 404 si la petición no es de un tenant.
- Las rutas del sistema usan el dominio de `config('tenant.system_domain')` (`PREFIX_URL` + `APP_URL_BASE` del `.env`).

Con eso, `php artisan route:cache` compila todas las rutas en **un solo archivo**, `bootstrap/cache/routes-v7.php`. Laravel lo carga en lugar de los archivos de rutas y se ahorran ~20-25 ms por petición.

### ⚠️ Consecuencia: las rutas nuevas no se ven hasta regenerar la caché

Mientras exista `bootstrap/cache/routes-v7.php`, Laravel **ignora** los archivos `routes/*.php` y `modules/*/Routes/*.php`. Si una actualización agrega o cambia rutas y no se ejecuta `route:cache`:
- las rutas nuevas responden **404**;
- las rutas modificadas siguen con el comportamiento viejo.

Lo mismo pasa con `config:cache` y el `.env`: los cambios en `.env` no se ven hasta regenerarla. Además, el dominio del sistema queda **grabado** en la caché de rutas: si cambia `APP_URL_BASE` o `PREFIX_URL`, hay que regenerar **las dos**.

### Pasos de actualización

Desde la carpeta del proyecto en el servidor, después del `git pull`:

```bash
cd /ruta/del/proyecto
git pull origin main

# 1. Limpiar las cachés viejas (config, rutas, vistas, eventos, caché de aplicación)
docker compose exec -T fpm_{N} php artisan optimize:clear

# 2. Regenerar las cachés: primero config, después rutas
docker compose exec -T fpm_{N} php artisan config:cache
docker compose exec -T fpm_{N} php artisan route:cache
```

`config:cache` también es necesario: `optimize:clear` borra la caché de config además de la de rutas.

> ⚠️ **El orden importa.** Si `optimize:clear` se ejecuta **después** de `config:cache` / `route:cache` (como en el manual anterior `actualizar-pro9.md`), borra lo que se acaba de generar. El sistema no da error, pero queda funcionando **sin caché**. Siempre: primero limpiar, después cachear.

**Solo cuando la actualización lo requiera** (antes del paso 1):

```bash
# Si cambió composer.lock
docker compose exec -T fpm_{N} composer install --no-dev --optimize-autoloader
# Si hay migraciones nuevas
docker compose exec -T fpm_{N} php artisan migrate --force
docker compose exec -T fpm_{N} php artisan tenancy:migrate --force
```

**Recomendado al final**, si cambió código que usan las colas (jobs, emisión, envío de correos):

```bash
# Los workers mantienen el código viejo en memoria hasta reiniciarse
docker compose exec -T fpm_{N} php artisan queue:restart
```

No hace falta reiniciar PHP-FPM: con `revalidate_freq=10`, OPcache toma los archivos nuevos (incluida la caché de rutas) en máximo 10 s. Si se quiere que sea inmediato: `docker compose exec -T fpm_{N} kill -USR2 1`.

### Comprobar que quedó bien

```bash
# Debe existir y tener la fecha de hoy
docker compose exec -T fpm_{N} ls -la bootstrap/cache/routes-v7.php bootstrap/cache/config.php

# Cantidad de rutas compiladas (~2 700)
docker compose exec -T fpm_{N} php artisan route:list --json | grep -o '"uri"' | wc -l
```

Después, en el navegador: entrar a un tenant (login, listado de comprobantes, emitir una boleta) y al dominio del sistema (login de administrador).

### Si `route:cache` falla

`route:cache` borra primero la caché anterior. Si falla, el sistema **sigue funcionando sin caché** (más lento, pero sin caerse), así que no hay urgencia de revertir.

El error más común es:

```
LogicException: Unable to prepare route [...] for serialization. Another route has already been assigned name [xxx].
```

Significa que dos rutas tienen el mismo nombre (`->name('xxx')`), normalmente en un módulo nuevo o modificado. Hay que avisar a desarrollo con el nombre que muestra el error. Mientras tanto, dejar el sistema sin caché de rutas:

```bash
docker compose exec -T fpm_{N} php artisan route:clear
```

### Si una ruta nueva da 404 después de actualizar

1. Regenerar la caché: `docker compose exec -T fpm_{N} php artisan route:cache`.
2. Recargar FPM: `docker compose exec -T fpm_{N} kill -USR2 1`. Con `revalidate_freq=10`, OPcache puede tardar hasta 10 s en ver el archivo nuevo.
3. Comprobar que la ruta exista: `docker compose exec -T fpm_{N} php artisan route:list --path=<parte-de-la-url>`.

### Con `script-update.sh`

El script hace estos mismos pasos (incluye `config:cache` y `route:cache`) llamando al servicio `fpm$SERVICE_NUMBER`. Si los servicios se llaman `fpm_{N}`, el segundo parámetro es `_{N}`:

```bash
./script-update.sh main _{N}
```

> El script ejecuta `cache:clear` en lugar de `optimize:clear` y no reinicia los workers. Si cambió código de las colas, ejecutar después `queue:restart`.

### Para desarrolladores: rutas nuevas

- Las rutas de tenant van dentro de `Route::middleware('tenant.required')`. **Nunca** usar `Route::domain($hostname->fqdn)`: rompe `route:cache`.
- No repetir nombres de ruta (`->name()`): `route:cache` falla con nombres duplicados.
- No usar `env()` en archivos de rutas: con `config:cache` devuelve `null`. Usar `config()`.
- Un segundo `->middleware()` encadenado **reemplaza** al primero. Agrupar los middleware en un solo arreglo.
- Antes de subir: `php artisan route:cache && php artisan route:clear` en local, y el test `vendor/bin/phpunit tests/Feature/Routing/RoutesTest.php`.
