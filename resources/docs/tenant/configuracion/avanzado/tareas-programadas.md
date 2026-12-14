---
title: Tareas programadas
description: "Haz que el sistema envíe y consulte automáticamente tus resúmenes, facturas y guías a SUNAT a la hora que elijas."
sidebar_position: 5
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-clock-play"></i> Tareas programadas

Una **tarea programada** es un trabajo que el sistema hace solo, todos los días, a la hora que elijas; por ejemplo, enviar a SUNAT el [resumen diario de boletas](/docs/app/comprobantes-pendientes/resumen-diario-de-boletas) a las 11 de la noche.

Para entrar, haz clic en **Configuración y más**, luego en **Configuraciones Globales**, y en la sección **Avanzado** elige **Tareas programadas**.

:::note Antes de empezar
Activa **Crontab - Tareas Programadas** en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#envio-automatico-a-sunat), pestaña **Extra**. Sin esta opción, las tareas de envío y consulta a SUNAT no hacen nada.
:::

---

## <i class="ti ti-plus"></i> 1. Crea una tarea

Pulsa **Nueva**:

<img class="only-light" src="img/config-tarea-nueva.png" alt="Ventana Nueva tarea con la Tarea Envío de resúmenes a SUNAT (1), la Hora de ejecución 23:00 (2) y Guardar (3)">
<img class="only-dark" src="img/config-tarea-nueva-dark.png" alt="Ventana Nueva tarea con la Tarea Envío de resúmenes a SUNAT (1), la Hora de ejecución 23:00 (2) y Guardar (3)">

1. **Tarea:** Qué hará el sistema (ver la tabla de abajo).
2. **Hora de ejecución:** A qué hora, todos los días; por ejemplo, `23:00`.
3. **Guardar:** Crea la tarea.

La tarea aparece en la lista con su **Hora de ejecución**, la **Ultima ejecución** y un **Log** con el resultado. En la columna **Clase** verás el nombre interno de la tarea, que está en inglés; por ejemplo, la de envío de resúmenes dice *SummarySendCommand*.

---

## <i class="ti ti-list-check"></i> 2. Elige la tarea

En la lista **Tarea** aparecen todas las tareas que existen. Las que tienen nombre en español están ya traducidas; las demás se muestran con su nombre técnico en inglés, que aquí explicamos también.

### Envío y consulta a SUNAT

Son las que más usarás.

| Tarea | Qué hace |
|---|---|
| **Envío de resúmenes a SUNAT** | Crea y envía el resumen de las boletas pendientes de cada día. |
| **Consulta de resúmenes a SUNAT** | Pregunta a SUNAT la respuesta de los resúmenes enviados. |
| **Enviar a SUNAT facturas** | Envía las facturas que quedaron sin enviar. |
| **Consultar el estado de los documentos** | Revisa en SUNAT el estado de tus comprobantes. |
| **Consultar todos los documentos anulados** | Revisa en SUNAT el estado de tus anulaciones. |
| **Enviar guías a SUNAT** | Envía las guías de remisión que quedaron sin enviar. |
| **Consultar guías** | Pregunta a SUNAT el estado de las guías enviadas. |

### Ventas, inventario y contabilidad

| Tarea | Qué hace |
|---|---|
| **Recrear nota de ventas con recurrencia** | Crea las notas de venta que se repiten cada cierto tiempo. |
| **Regularizar costo ponderado de los productos** | Recalcula el costo promedio de tus productos. |
| **Actualización de filtros de los productos** | Reconstruye el texto con el que el buscador encuentra tus productos. Úsala si el buscador no halla productos que sí existen. |
| **Rellenar datos para Información de libro de cuentas** | Completa los datos que necesita el libro de cuentas. |
| **CashLedgerBackfillCommand** | Reconstruye los movimientos de caja a partir de los pagos que fueron a caja. Corrige un saldo de caja descuadrado. |
| **RegularizeStockKardexCommand** | Genera los movimientos de kardex que faltan cuando el stock de un almacén no coincide con el saldo del kardex. |
| **RegularizeItemWarehouseForItems** | Crea con stock 0 los productos que faltan en un almacén. |
| **MarkItemLotsSoldFromDispatchesCommand** | Marca como vendidas las series usadas en guías que ya descontaron stock. |
| **FillItemPriceLabelsCommand** | Llena las presentaciones y precios de las etiquetas de precio activas usando el precio base del producto. |

### Tienda virtual

| Tarea | Qué hace |
|---|---|
| **ExpireDiscountCampaignsCommand** | Desactiva las campañas de descuento cuya fecha de vencimiento ya pasó. |
| **RegenerateEcommerceQuotationPdfsCommand** | Vuelve a crear los PDF de las cotizaciones de la tienda con la numeración estándar `COT-número`. |
| **PrunePrintOrdersCommand** | Borra las órdenes de impresión que ya se imprimieron para que la base de datos no crezca. |

### Copias de seguridad y limpieza

| Tarea | Qué hace |
|---|---|
| **Backup de la base de datos (individual o por completo)** | Guarda una copia de la base de datos. |
| **Obtener los archivos generados dentro del sistema en un zip (individual por completo)** | Guarda en un zip los archivos que el sistema generó (XML, PDF, imágenes). |
| **PruneBackups** | Elimina las copias de seguridad vencidas y libera procesos de copia que quedaron colgados. |
| **CleanTenantPdfsCommand** | Elimina los archivos PDF guardados de las empresas para liberar espacio. |
| **CleanTenantStorageCommand** | Ejecuta la limpieza de archivos programada para cada empresa. |
| **PruneOrphanTenantStorageCommand** | Elimina los archivos de empresas que ya no existen. |
| **CatalogCacheClearCommand** | Limpia la memoria temporal de catálogos (tipos SUNAT, medios de pago…). Úsala si un catálogo muestra datos viejos. |

### Para el proveedor del sistema

Estas tareas son de administración o desarrollo. **No las uses** si tu proveedor no te lo indica.

| Tarea | Qué hace |
|---|---|
| **Consultar documentos a otro URL si tienes activado el modo offline** | Consulta los documentos en el servidor principal cuando trabajas sin conexión. |
| **Enviar los documentos hacia el servidor offline** | Envía los documentos al servidor del modo sin conexión. |
| **Guardar data respecto a datos del servidor** | Guarda datos del estado del servidor. |
| **CountResellerDocumentsCommand** / **MeasureResellerStorageCommand** | Cuentan los documentos del mes y miden el almacenamiento usado, para los límites del plan. |
| **TenantSchedulesDispatchCommand** / **TenantSchedulesSyncCommand** | Ejecutan y recalculan la agenda de tareas de cada empresa. |
| **MozoSyncCommand** / **VendeyaSyncCommand** | Reaplican el logo configurado de Mozo o Vendeya en los archivos del sistema. |
| **Cambiar contraseñas de los tenants** | Cambia las contraseñas de las empresas. |
| **Restaurar base de datos demo de un archivo SQL**, **Backup de la demo**, **Restaurar los datos de la demo**, **Restaurar backup temporal de demo** | Preparan y reinician la empresa de demostración. |
| **DemoCatalogImportCommand** / **DemoItemsFillImagesCommand** / **DemoTransaccionesCommand** | Cargan productos, fotos, ingresos y gastos de ejemplo en la demo. |
| **BuildDocsNovedadesCommand** / **SyncDocsNovedadesCommand** / **Generar changelog** | Generan las páginas de novedades y el registro de cambios. |
| **MakeTenancyMigrationCommand** / **TenantMigrationsMakeIdempotentCommand** | Herramientas de desarrollo para las migraciones de la base de datos. |

:::tip Consejo
Para enviar tus boletas sin preocuparte, crea dos tareas: **Envío de resúmenes a SUNAT** a las `23:00` y **Consulta de resúmenes a SUNAT** a las `23:30`.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Creé la tarea, pero no se ejecuta.**
Revisa que **Crontab - Tareas Programadas** esté activo. Si lo está, las tareas también necesitan que el servidor las ejecute: pídele a tu proveedor del sistema que lo revise.

**¿Puedo borrar una tarea?**
Sí, desde su fila, en **Acciones**.
