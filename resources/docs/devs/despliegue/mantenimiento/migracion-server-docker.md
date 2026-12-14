---
title: Migración de servidor con Docker
description: "Migración integral de volúmenes de Docker, proxy Nginx y certificados SSL entre dos servidores Linux."
sidebar_position: 3
---

# <i class="ti ti-transfer"></i> Migración de servidor con Docker

Procedimiento para clonar y migrar una instalación completa basada en Docker (aplicación, volúmenes de base de datos, proxy y certificados SSL) hacia una nueva máquina virtual.

> **¿Cuál guía usar?** Este método copia el volumen de MariaDB tal cual, por eso el servidor nuevo debe usar la misma imagen de MariaDB. Si solo quieres llevar los datos a un facturador ya instalado, usa [Migración con respaldos SQL](/docs/devs/despliegue/mantenimiento/migracion). Para elegir entre todas las opciones, ver [Actualizar o migrar el sistema](/docs/devs/despliegue/mantenimiento/actualizar-migrar).

---

## 📋 Requisitos Previos

- Acceso SSH a ambos servidores con privilegios `root` o `sudo`.
- Misma arquitectura y distribución base recomendada (Ubuntu 22.04 / 24.04).
- Espacio en disco disponible suficiente en el servidor de destino.

---

## 📦 Fase 1: Empaquetado en Servidor A (Origen)

1. En el servidor origen, instale las utilidades de compresión:

   ```bash
   apt update && apt -y install zip unzip
   ```

2. Cree un directorio temporal para consolidar la migración:

   ```bash
   mkdir -p /root/migracion_pack
   ```

3. Copie las carpetas del proxy y certificados:

   ```bash
   cp -r /root/proxy /root/migracion_pack/
   cp -r /root/certs /root/migracion_pack/
   ```

4. Comprima el directorio del facturador:

   ```bash
   tar -czvf /root/migracion_pack/facturador.tar.gz /ruta/del/facturador/
   ```

5. Detenga los contenedores del facturador para que la base de datos no cambie mientras se copia. Si copia el volumen con MariaDB encendido, la copia puede quedar corrupta:

   ```bash
   cd /ruta/del/facturador && docker compose stop
   ```

6. Comprima el volumen físico de MariaDB/MySQL:

   ```bash
   cd /var/lib/docker/volumes/
   tar -czvf /root/migracion_pack/mysql_data.tar.gz [nombre_volumen_mariadb]/
   ```

   Puede ver el nombre del volumen con `docker volume ls`. Al terminar, vuelva a levantar el servidor origen con `docker compose start` si debe seguir atendiendo mientras se completa la migración.

---

## 🚀 Fase 2: Transferencia al Servidor B (Destino)

Envíe el paquete completo hacia el nuevo servidor mediante SCP:

```bash
scp -r /root/migracion_pack root@[IP_SERVIDOR_B]:/root/
```

---

## ⚙️ Fase 3: Despliegue en Servidor B

1. En el servidor destino, verifique que Docker y Docker Compose se encuentren instalados y la red `proxynet` esté creada:

   ```bash
   docker network create proxynet || true
   ```

2. Descomprima y ubique los archivos:

   ```bash
   cd /root/migracion_pack/
   mv proxy /root/
   mv certs /root/
   tar -xzvf facturador.tar.gz -C /ruta_destino/
   tar -xzvf mysql_data.tar.gz -C /var/lib/docker/volumes/
   ```

3. Inicie el proxy y los contenedores del facturador:

   ```bash
   cd /root/proxy && docker compose up -d
   cd /ruta_destino/facturador && docker compose up -d
   ```

4. Actualice el registro DNS (Tipo A) de su dominio apuntando a la nueva dirección IP pública.

5. Verifique que todo funcione: `docker ps` debe mostrar todos los contenedores en estado `Up`, y debe poder ingresar al administrador y a una empresa, y emitir un comprobante de prueba.