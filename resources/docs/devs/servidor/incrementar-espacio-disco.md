---
title: Aumentar el espacio en disco
description: "Guía completa para redimensionar y ampliar el almacenamiento en Google Cloud Platform y AWS."
sidebar_position: 8
---

# <i class="ti ti-device-floppy"></i> Aumentar el espacio en disco

Cuando el servidor se queda sin espacio de almacenamiento para comprobantes, base de datos o logs, se puede expandir la capacidad del disco siguiendo estos métodos:

---

## Google Cloud Platform — Modo 1 (Ampliación en caliente)

1. Inicie sesión en la consola: **[Google Cloud Console](https://console.cloud.google.com)**.
2. Diríjase a **Compute Engine > Discos**.
3. En el listado ubique el disco de su instancia. En el menú de acciones pulse **Crear instantánea (Snapshot)** para asegurar un respaldo preventivo.

![Crear instantánea en GCP](img/impremendar_disco_12.png)

4. Una vez generada la instantánea, regrese a la lista de discos y haga clic sobre el nombre del disco.
5. Pulse **Editar**, modifique el tamaño asignado (ej. de 50GB a 100GB) y guarde los cambios. Esta operación no afecta los datos ni requiere reiniciar la máquina virtual.

![Editar tamaño de disco](img/impremendar_disco_11.png)

6. Conéctese vía SSH a su instancia e ingrese como superusuario:

   ```bash
   sudo su -
   ```

7. Instale la utilidad de particionado en caliente:

   ```bash
   apt update && apt -y install cloud-guest-utils
   ```

8. Ejecute `df -h` para verificar el nombre del dispositivo y partición raíz (comúnmente `/dev/sda1` o `/dev/vda1`):

![Verificar partición](img/impremendar_disco_10.png)

9. Extienda la partición con `growpart` (indicando el dispositivo y el número de partición):

   ```bash
   growpart /dev/sda 1
   ```

10. Expanda el sistema de archivos `ext4` para ocupar todo el nuevo espacio:

    ```bash
    resize2fs /dev/sda1
    ```

11. Confirme el nuevo espacio disponible con `df -h`.

---

## Google Cloud Platform — Modo 2 (Nueva Instancia desde Instantánea)

1. Diríjase a **Compute Engine > Instantáneas** y pulse **Crear instantánea** seleccionando el disco de la VM actual.

![Instantánea GCP](img/impremendar_disco_9.png)

2. Vaya a **Compute Engine > Instancias de VM** y haga clic en **Crear instancia**.

![Crear nueva VM](img/impremendar_disco_8.png)

3. Asigne el nombre de la nueva VM, memoria y CPU requeridos.

![Configuración VM](img/impremendar_disco_7.png)

4. En **Disco de arranque**, pulse **Cambiar**:

![Cambiar disco de arranque](img/impremendar_disco_6.png)

5. Defina el nuevo tamaño total deseado:

![Nuevo tamaño](img/impremendar_disco_5.png)

6. En la pestaña **Instantáneas**, elija el snapshot de respaldo creado en el paso 1 y pulse **Seleccionar**.

![Seleccionar snapshot](img/impremendar_disco_4.png)

7. Habilite el tráfico HTTP/HTTPS y haga clic en **Crear**.

![Habilitar firewall](img/impremendar_disco_3.png)

8. Al iniciar la nueva VM, actualice la IP en los registros DNS de su proveedor si cambió la dirección pública.

![IP nueva VM](img/impremendar_disco_2.png)

9. Valide el almacenamiento con `df -h`. Si la partición requiere ampliarse, ejecute:

   ```bash
   sudo apt -y install cloud-guest-utils
   sudo growpart /dev/sda 1
   sudo resize2fs /dev/sda1
   ```

10. Detenga o elimine la instancia anterior que quedó sin espacio.

![Detener VM previa](img/impremendar_disco_1.png)

---

## Amazon Web Services (AWS EC2)

En AWS EC2, modifique el volumen EBS directamente desde la consola (**Volumes > Modify Volume**) y aplique el redimensionamiento del sistema de archivos en consola mediante:

```bash
sudo growpart /dev/xvda 1
sudo resize2fs /dev/xvda1   # Para ext4
# o sudo xfs_growfs /       # Si utiliza XFS
```
