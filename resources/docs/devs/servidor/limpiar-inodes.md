---
title: Limpieza de inodes
description: "Diagnóstico y resolución del error No space left on device por agotamiento de inodos en Docker y Linux."
sidebar_position: 9
---

# <i class="ti ti-files-off"></i> Limpieza de inodes

El inodo (*inode*) es la estructura interna del sistema de archivos en GNU/Linux que indexa metadatos de archivos y directorios. Aunque aún quede espacio en gigabytes (`df -h`), si se agotan los inodos (`df -i` al 100%), el sistema arrojará el error **"No space left on device"**.

---

## 🔍 Diagnóstico de Inodes

1. Verifique el espacio disponible en disco:

   ```bash
   df -h
   ```

![Espacio en disco](img/limpiar_inodes_1.png)

2. Verifique el uso de inodos disponibles:

   ```bash
   df -i
   ```

![Uso de inodes](img/limpiar_inodes_2.png)

Si la columna `IUse %` se encuentra en 100%, continúe con los pasos de limpieza.

---

## 🧹 Procedimiento de Limpieza Manual

1. Ingrese a la raíz del servidor (`cd /`) y ejecute para ubicar qué directorio almacena más archivos:

   ```bash
   find . -printf "%h\n" | cut -d/ -f-2 | sort | uniq -c | sort -rn
   ```

2. Usualmente `/var` encabeza la lista debido a capas antiguas de Docker (`/var/lib/docker/overlay2`):

![Directorio var saturado](img/limpiar_inodes_3.png)
![Directorio lib saturado](img/limpiar_inodes_4.png)
![Overlay2 de Docker](img/limpiar_inodes_5.png)

3. Revise los contenedores activos:

   ```bash
   docker ps
   ```

![Contenedores activos](img/limpiar_inodes_7.png)

4. Detenga los contenedores de la aplicación y el proxy para poder purgar capas huérfanas:

   ```bash
   # Dentro de la carpeta del facturador:
   docker compose down
   # o docker stop $(docker ps -a -q)

   # En el proxy (si aplica):
   cd /root/proxy && docker compose down
   ```

5. Reinicie el demonio de Docker:

   ```bash
   systemctl restart docker
   ```

6. Ejecute una poda profunda del sistema Docker:

   ```bash
   docker system prune -a --volumes
   ```

![Docker Prune](img/limpiar_inodes_8.png)

   Confirme con `y`. Este comando eliminará contenedores detenidos, redes no utilizadas, imágenes huérfanas y caché de compilación sin tocar los volúmenes montados fuera de Docker.

7. Valide nuevamente con `df -i`. El porcentaje habrá bajado considerablemente:

![Inodes reducidos](img/limpiar_inodes_9.png)

8. Vuelva a levantar el proxy y los contenedores:

   ```bash
   cd /root/proxy && docker compose up -d
   cd /ruta/facturador && docker compose up -d
   ```

:::tip Si proxynet no existe
Si obtiene el error `ERROR: Network proxynet not found`, cree la red externa manualmente:
```bash
docker network create proxynet
docker compose up -d
```
:::

![Verificación de servicios](img/limpiar_inodes_12.png)
