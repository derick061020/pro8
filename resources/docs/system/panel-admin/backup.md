---
title: Backup
description: "Genera copias de seguridad de las bases de datos y archivos de tus clientes, descárgalas o envíalas a un servidor FTP."
sidebar_position: 11
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-database-export"></i> Backup

Un **backup** es una copia de seguridad de los datos de tus clientes: sus ventas, comprobantes, productos y demás información, y, si quieres, sus archivos (XML, PDF y constancias de SUNAT). Si el servidor falla o se borra algo por error, con el backup se pueden recuperar los datos.

Para entrar, haz clic en **Backup** en el menú lateral.

<img class="only-light" src="img/backup-vista-general.png" alt="Pantalla Backup con las tarjetas Generar backup y Enviar por FTP, la Bandeja de descargas con cuatro backups de ejemplo y Cómo restaurar un backup">
<img class="only-dark" src="img/backup-vista-general-dark.png" alt="Pantalla Backup con las tarjetas Generar backup y Enviar por FTP, la Bandeja de descargas con cuatro backups de ejemplo y Cómo restaurar un backup">

:::tip Consejo
Genera un backup de **Todos los clientes** con frecuencia (por ejemplo, una vez por semana) y antes de cada [actualización](/docs/admin/panel-admin/actualizacion). Descárgalo y guárdalo fuera del servidor, en tu computadora o en la nube.
:::

---

## <i class="ti ti-file-zip"></i> 1. Genera un backup

<img class="only-light" src="img/backup-generar.png" alt="Tarjeta Generar backup con el espacio en disco (1), Clientes a respaldar con Un cliente elegido (2), el Cliente Comercial Andina (3), el switch Incluir archivos (4) y el botón Generar backup (5)">
<img class="only-dark" src="img/backup-generar-dark.png" alt="Tarjeta Generar backup con el espacio en disco (1), Clientes a respaldar con Un cliente elegido (2), el Cliente Comercial Andina (3), el switch Incluir archivos (4) y el botón Generar backup (5)">

1. **Espacio en disco:** **Disponible en disco** es el espacio libre del servidor; **Ocupado por archivos de facturación**, lo que ocupan los archivos de tus clientes.
2. **Clientes a respaldar:**
   - **Todos los clientes:** Copia a todos tus clientes en un solo archivo `.zip`. Dentro hay un `.zip` por cliente.
   - **Un cliente:** Copia a un solo cliente.
3. **Cliente:** Aparece si elegiste **Un cliente**; por ejemplo, **Comercial Andina S.A.C.**
4. **Incluir archivos:** Actívalo para copiar también los archivos del cliente: XML, PDF y constancias de SUNAT (CDR). Desactívalo para copiar solo la base de datos; el backup sale más rápido y pesa menos.
5. **Generar backup:** Empieza el backup.

El backup se genera en segundo plano: puedes salir de la página o seguir trabajando. Según el tamaño, puede tardar desde unos minutos hasta más de una hora.

:::note Nota
El backup **no incluye** los logos de las empresas ni las imágenes de los productos.
:::

:::warning Advertencia
El servidor necesita al menos 5 GB libres para generar un backup. Si hay menos, el backup sale **Fallido** con el mensaje **"Espacio en disco insuficiente para generar el backup"**. Libera espacio en [Almacenamiento](/docs/admin/panel-admin/gestion-almacenamiento) o borra backups viejos de la bandeja.
:::

:::note Nota
No puedes pedir dos backups del mismo cliente a la vez, ni dos de **Todos los clientes** a la vez. Espera a que termine el que está en curso.
:::

---

## <i class="ti ti-download"></i> 2. Descárgalo desde la bandeja

La **Bandeja de descargas** muestra los backups que pediste. Se actualiza sola cada pocos segundos; también puedes pulsar **Actualizar**.

<img class="only-light" src="img/backup-bandeja.png" alt="Bandeja de descargas con cuatro backups de ejemplo y las columnas Cliente, Tipo, Estado, Solicitado, Finalizado, Tamaño y Acciones numeradas del 1 al 7, y el botón Actualizar">
<img class="only-dark" src="img/backup-bandeja-dark.png" alt="Bandeja de descargas con cuatro backups de ejemplo y las columnas Cliente, Tipo, Estado, Solicitado, Finalizado, Tamaño y Acciones numeradas del 1 al 7, y el botón Actualizar">

1. **Cliente:** El cliente copiado, con el nombre de su base de datos debajo; o **Todos los clientes**.
2. **Tipo:** **Individual** o **Todos**.
3. **Estado:**
   - **En cola:** espera su turno.
   - **Procesando:** se está generando.
   - **Listo:** ya puedes descargarlo.
   - **Fallido:** no se pudo generar. Pasa el mouse sobre la etiqueta para ver el motivo.
4. **Solicitado:** Cuándo lo pediste.
5. **Finalizado:** Cuándo terminó.
6. **Tamaño:** Cuánto pesa el archivo; por ejemplo, 312.0 MB.
7. **Acciones:** Pulsa los tres puntos y elige **Descargar** para bajar el `.zip` a tu computadora o **Eliminar** para borrarlo del servidor.

:::warning Advertencia
Los backups se borran solos del servidor después de 30 días. Descarga los que quieras conservar.
:::

---

## <i class="ti ti-upload"></i> 3. Envíalo a un servidor FTP

Si tienes un servidor de respaldo, puedes enviarle una copia sin descargarla. Se envía el **último backup generado**: arriba ves su nombre y su fecha. Si todavía no generaste ninguno, la tarjeta dice **"Todavía no hay un backup para enviar"**.

<img class="only-light" src="img/backup-ftp.png" alt="Tarjeta Enviar por FTP con el último backup, los campos Host/IP, Puerto, Usuario y Contraseña numerados del 1 al 4 y el botón Enviar (5)">
<img class="only-dark" src="img/backup-ftp-dark.png" alt="Tarjeta Enviar por FTP con el último backup, los campos Host/IP, Puerto, Usuario y Contraseña numerados del 1 al 4 y el botón Enviar (5)">

1. **Host/IP:** Dirección del servidor FTP; por ejemplo, `ftp.respaldos-andina.pe`.
2. **Puerto:** Por ahora el envío usa siempre el puerto `21`, aunque escribas otro.
3. **Usuario:** El usuario del servidor FTP.
4. **Contraseña:** Su contraseña. No se guarda: tendrás que escribirla cada vez.
5. **Enviar:** Sube el archivo.

:::warning Advertencia
El FTP envía el archivo **sin cifrar**: alguien en la misma red podría ver el backup y la contraseña. Úsalo solo con un servidor de confianza, idealmente en tu propia red.
:::

---

## <i class="ti ti-restore"></i> 4. Restaura un backup

Restaurar es volver a cargar los datos de un backup en el servidor. Se hace desde el servidor, no desde el panel: pásale estos pasos a quien administra tu servidor. La tarjeta **Cómo restaurar un backup**, al final de la pantalla, tiene un resumen.

1. Descomprime el `.zip` del cliente. Dentro hay un archivo `.sql.gz` (la base de datos) y, si activaste **Incluir archivos**, varias carpetas (`signed`, `unsigned`, `cdr`, `pdf`, etc.).
2. Carga la base de datos. Reemplaza `[archivo]`, `[usuario]` y `[base_de_datos]`; el nombre de la base de datos es el que aparece debajo del cliente en la bandeja (por ejemplo, `docsdemo_andina`):

   ```bash
   gunzip < [archivo].sql.gz | mysql -u [usuario] -p [base_de_datos]
   ```

3. Copia cada carpeta del `.zip` dentro de la carpeta del cliente en el servidor:

   ```bash
   cp -r [carpeta_del_zip]/signed storage/app/tenancy/tenants/[base_de_datos]/
   ```

   Repite con cada carpeta del `.zip`.

:::danger Peligro
Restaurar **reemplaza** los datos actuales del cliente por los del backup. Todo lo que el cliente registró después de la fecha del backup se pierde. Antes de restaurar, genera un backup del estado actual por si necesitas volver atrás.
:::
