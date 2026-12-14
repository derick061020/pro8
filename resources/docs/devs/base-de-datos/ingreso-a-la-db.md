---
title: Cambiar el estado de un comprobante en la base de datos
description: "Cómo ajustar el estado visual de comprobantes en la tabla documents de cada tenant como último recurso."
sidebar_position: 3
---

# <i class="ti ti-status-change"></i> Cambiar el estado de un comprobante en la base de datos

:::info Requisitos Previos
Antes de proceder, asegúrese de tener acceso a:
- Archivo `.env` del servidor.
- Credenciales de acceso a MariaDB/MySQL.
- Respaldo de seguridad previo de la base de datos tenant.
:::

---

## 🔌 Requisitos de Conexión

Para conectarse a la base de datos del servidor requerirá los siguientes datos (obtenidos del `.env`):

- **Nombre del host / IP:** IP pública del servidor o túnel SSH.
- **Usuario:** Generalmente `root`.
- **Contraseña:** Se encuentra en el archivo `.env` como `MYSQL_ROOT_PASSWORD`.
- **Puerto:** Se encuentra en el archivo `.env` como `MYSQL_PORT_HOST` o `3306`.

![Conexión a la base de datos](img/conexion-bd.png)

---

## 🗄️ Interfaz de la Base de Datos

Al abrir el gestor (HeidiSQL, DBeaver o Navicat), se visualizará el listado de bases de datos:

![Vista de la base de datos](img/vista-db.png)

---

## 🔄 Cambio de Estados de Comprobantes

:::tip Ubicación Correcta
Asegúrese de seleccionar el esquema tenant correcto (ejemplo: `tenancy_empresa1`) antes de ejecutar cualquier modificación.
:::

### Proceso de Edición

1. Seleccione la base de datos del tenant respectivo.
2. Abra la tabla `documents`.
3. Ubique la fila correspondiente al comprobante y localice la columna `state_type_id`.

![Tabla de documentos](img/tabla-documentos.png)

### Catálogo de Estados

Los valores de `state_type_id` son:

| `state_type_id` | Estado |
| --- | --- |
| `01` | Registrado |
| `03` | Enviado |
| `05` | Aceptado |
| `07` | Observado |
| `09` | Rechazado |
| `11` | Anulado |
| `13` | Por anular |

4. Cambie el valor de `state_type_id` y guarde la fila.

:::danger ⚠️ Advertencia Crítica
Este cambio es **ÚNICAMENTE VISUAL** a nivel de la plataforma local y debe utilizarse como **ÚLTIMO RECURSO**.
- El cambio manual en BD **no** transmite ni actualiza el estado ante los servidores de SUNAT.
- La tabla de documentos almacena llaves foráneas críticas; evite modificar columnas de montos, totales o hashes sin conocimiento técnico profundo.
:::

---

## Cómo verificar

Abra el listado de comprobantes en el facturador, busque el comprobante y confirme que muestra el nuevo estado.

## Si algo sale mal

Si cambió una fila equivocada, vuelva a poner el `state_type_id` que tenía. Si modificó otras columnas, restaure el respaldo de la base del tenant ([Restauración de base de datos](/docs/devs/docker/restauracion-mysql)).
