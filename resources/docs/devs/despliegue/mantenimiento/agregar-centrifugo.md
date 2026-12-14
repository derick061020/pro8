---
title: Agregar Centrifugo a un sistema
description: "Cómo levantar Centrifugo, el servidor de websockets de los avisos en tiempo real, en una instalación Docker de Pro 9.5."
sidebar_position: 5
---

# <i class="ti ti-broadcast"></i> Agregar Centrifugo a un sistema

Centrifugo es el servidor de websockets del sistema: con él llegan en tiempo real las notificaciones del encabezado y los pedidos de restaurante. Para levantarlo en una instancia se tocan tres archivos, en este orden: `centrifugo.json`, `.env` y `docker-compose.yml`.

:::tip Con el script de actualización
Si actualizas con `actualizar_facturador.sh`, la opción `--centrifugo` hace estos pasos por ti. Mira [Optimización de Docker](/docs/devs/despliegue/mantenimiento/optimizacion-docker).
:::

## Antes de copiar: reemplaza estos valores

En todos los bloques aparecen como texto literal, para que puedas hacer buscar y reemplazar.

| Marcador | Qué es | Ejemplo |
|----------|--------|---------|
| `NNNN` | El número del sistema. Es el mismo que ya usa el servicio `fpm_NNNN` en tu `docker-compose.yml`. | `2003` |
| `dominio` | El dominio del sistema, con puntos. | `facturador.midominio.com` |
| `dominio_` | El mismo dominio con guiones bajos, porque va en el nombre del contenedor. | `facturador_midominio_com` |

---

## <i class="ti ti-file-code"></i> Paso 1: El archivo centrifugo.json

Va en la raíz del proyecto, al lado del `docker-compose.yml`. Ya viene en el repositorio; si no lo tienes, créalo con este contenido. Es igual para todos los sistemas y no lleva reemplazos.

```json
{
  "client": {
    "allowed_origins": ["*"],
    "insecure": true
  },
  "health": {
    "enabled": true
  },
  "channel": {
    "namespaces": [
      {
        "name": "restaurant",
        "allow_subscribe_for_anonymous": true,
        "allow_publish_for_anonymous": false
      }
    ]
  },
  "log": {
    "level": "info"
  }
}
```

:::warning Ubicación
El `docker-compose.yml` lo monta como `./centrifugo.json`. Si lo guardas en otra carpeta, el contenedor arranca y muere de inmediato.
:::

---

## <i class="ti ti-settings"></i> Paso 2: Variables en el .env

Agrega al final del `.env` del sistema:

```ini
CENTRIFUGO_API_KEY=centrifugopassword
CENTRIFUGO_URL=http://centrifugo_1:8000
CENTRIFUGO_PORT_HOST=8000
```

- **`CENTRIFUGO_API_KEY`:** La clave con la que el backend publica eventos. Puedes cambiarla por una propia; el contenedor la toma de esta misma variable.
- **`CENTRIFUGO_URL`:** Apunta al contenedor `centrifugo_1`. Si el PHP de este sistema no logra publicar eventos, cámbiala por el nombre real del contenedor que creas en el paso 3: `http://centrifugo_dominio_:8000`.
- **`CENTRIFUGO_PORT_HOST`:** El puerto del servidor donde se publica Centrifugo. Lo usa el `docker-compose.yml` del paso 3.

El navegador se conecta a `wss://ws.` más el dominio del sistema. Si necesitas otra dirección, defínela en `CENTRIFUGO_WS_URL`.

---

## <i class="ti ti-brand-docker"></i> Paso 3: El servicio en docker-compose.yml

Dentro de `services:`, al mismo nivel de indentación que los demás servicios (por ejemplo `fpm_NNNN`). Respeta los espacios.

```yaml
    centrifugo_NNNN:
        image: centrifugo/centrifugo:latest
        container_name: centrifugo_dominio_
        command: centrifugo -c /centrifugo/centrifugo.json
        volumes:
            - ./centrifugo.json:/centrifugo/centrifugo.json:ro
        environment:
            CENTRIFUGO_HTTP_API_KEY: ${CENTRIFUGO_API_KEY}
            VIRTUAL_HOST: ws.dominio
        restart: always
        ports:
            - "${CENTRIFUGO_PORT_HOST}:8000"
        depends_on:
            - fpm_NNNN
```

:::warning El nombre y el dominio deben ser del mismo sistema
Si el contenedor se llama `centrifugo_facturador_midominio_com`, el `VIRTUAL_HOST` tiene que ser `ws.facturador.midominio.com`, no el de otro sistema. Es el error más común al copiar de una instancia anterior.
:::

:::info Puerto 8000
Solo un contenedor por servidor puede publicar el puerto `8000`. Si en esta máquina ya hay otro Centrifugo, pon un puerto libre en `CENTRIFUGO_PORT_HOST`, por ejemplo `8001`, o quita el bloque `ports` si el acceso es solo por `VIRTUAL_HOST`.
:::

---

## <i class="ti ti-player-play"></i> Paso 4: Levantar y verificar

Desde la carpeta del proyecto:

```bash
# 1. Validar que el YAML quedó bien formado
docker compose config

# 2. Levantar solo el servicio nuevo
docker compose up -d centrifugo_NNNN

# 3. Ver que quedó arriba (Up, no Restarting)
docker ps | grep centrifugo

# 4. Revisar el arranque
docker logs --tail 50 centrifugo_dominio_

# 5. Probar el health check: debe responder 200
curl -i http://localhost:8000/health
```

Si usaste otro puerto en `CENTRIFUGO_PORT_HOST`, cámbialo en el `curl`. Desde el navegador, el endpoint público queda en `wss://ws.dominio/connection/websocket`.

---

## <i class="ti ti-checks"></i> Ejemplo resuelto

Así queda el bloque para el sistema `2003` con dominio `facturador.midominio.com`:

```yaml
    centrifugo_2003:
        image: centrifugo/centrifugo:latest
        container_name: centrifugo_facturador_midominio_com
        command: centrifugo -c /centrifugo/centrifugo.json
        volumes:
            - ./centrifugo.json:/centrifugo/centrifugo.json:ro
        environment:
            CENTRIFUGO_HTTP_API_KEY: ${CENTRIFUGO_API_KEY}
            VIRTUAL_HOST: ws.facturador.midominio.com
        restart: always
        ports:
            - "${CENTRIFUGO_PORT_HOST}:8000"
        depends_on:
            - fpm_2003
```

---

## <i class="ti ti-list-check"></i> Lista de verificación

- `centrifugo.json` está en la misma carpeta que el `docker-compose.yml`.
- El `.env` tiene `CENTRIFUGO_API_KEY`, `CENTRIFUGO_URL` y `CENTRIFUGO_PORT_HOST`.
- El número del servicio coincide con el `fpm_` que ya existe.
- El dominio del `container_name` y el del `VIRTUAL_HOST` son del mismo sistema.
- El puerto del servidor no choca con otro contenedor.
- Existe el registro DNS `ws.dominio` apuntando al servidor.
- `curl http://localhost:8000/health` responde 200.

---

## <i class="ti ti-help-circle"></i> Si algo falla

**El contenedor se reinicia en bucle.**
Casi siempre es el archivo de configuración: no existe en la ruta, o el JSON tiene un error de sintaxis. Míralo con `docker logs centrifugo_dominio_`.

**Error de puerto ya asignado.**
Otro contenedor ya usa ese puerto en el servidor. Cambia `CENTRIFUGO_PORT_HOST` en el `.env`.

**El navegador no conecta al websocket.**
Revisa que el `VIRTUAL_HOST` sea correcto, que el proxy lo haya tomado (reinicia el contenedor del proxy si hace falta) y que el DNS de `ws.dominio` resuelva.

**El backend no publica eventos.**
Revisa `CENTRIFUGO_URL`: debe apuntar a un contenedor que el PHP alcance, en la misma red de Docker. Verifica también que `CENTRIFUGO_API_KEY` sea la misma en el `.env` y en el contenedor.

**Dejó de arrancar después de un pull.**
La imagen está en `:latest`, así que puede saltar a una versión mayor con otro formato de configuración. Si pasa, fija en `image:` la versión que tenías funcionando.
