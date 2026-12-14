---
title: La pantalla de reportes
sidebar_label: Cómo usar los reportes
description: "Encuentra cada reporte del sistema, filtra por periodo, exporta a PDF o Excel y descarga los reportes grandes desde la Bandeja de descargas."
sidebar_position: 1
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-report-analytics"></i> La pantalla de reportes

Todos los reportes del sistema están en una sola pantalla, ordenados en tarjetas. Haz clic en **Reportes** en el menú lateral:

<img class="only-light" src="img/reportes-pantalla.png" alt="Pantalla Reportes con las tarjetas General (1), Compras (2), Ventas (3), Ventas/Comisiones (4), Pedidos (5) y Guias (6)">
<img class="only-dark" src="img/reportes-pantalla-dark.png" alt="Pantalla Reportes con las tarjetas General (1), Compras (2), Ventas (3), Ventas/Comisiones (4), Pedidos (5) y Guias (6)">

| Tarjeta | Reportes | Guía |
|---|---|---|
| 1. **General** | **Consistencia documentos** y **Validador de documentos** | [Consistencia documentos](/docs/app/reportes/consistencia-documentos) y [Validador de documentos](/docs/app/reportes/validador-de-documentos) |
| | **Análisis comercial** | [Reportes de ventas](/docs/app/reportes/reportes-de-ventas#analisis-comercial) |
| | **Descarga masiva - documentos** | [Descarga masiva](/docs/app/reportes/descarga-masiva) |
| | **Bandeja descarga de reportes** | En esta página, más abajo |
| | **Actividades del sistema** | [Actividades del sistema](/docs/app/reportes/actividades-del-sistema) |
| 2. **Compras** | **Compras totales**, **Activos fijos**, **Producto - busqueda individual** y **Productos** | [Reportes de compras](/docs/app/reportes/reportes-de-compras) |
| 3. **Ventas** | **Documentos**, **Clientes**, **Cotizaciones**, **Notas de Venta**, **Detracciones** y **Propinas** | [Reportes de ventas](/docs/app/reportes/reportes-de-ventas) |
| | **Producto - busqueda individual**, **Productos**, **Consolidado de items**, **Producto - Marca** y **Productos por agotarse** | [Reportes de productos](/docs/app/reportes/reportes-de-productos) |
| | **Estado de cuenta** | [Estado de cuenta](/docs/app/reportes/estado-de-cuenta) |
| 4. **Ventas/Comisiones** | **Utilidad ventas**, **Ventas**, **Utilidad detallado** y **Cuentas pendientes** | [Comisiones y utilidades](/docs/app/reportes/comisiones-y-utilidades) |
| 5. **Pedidos** y 6. **Guias** | **General** y **Consolidado de items** | [Pedidos y guías](/docs/app/reportes/pedidos-y-guias) |

:::tip Consejo
Si entras a los reportes todos los días, agrega **Reportes** a **Favoritos**, arriba del menú lateral: mira [Accesos directos](/docs/app/empieza-aqui/accesos-directos).
:::

---

## <i class="ti ti-filter"></i> Filtra y exporta

La mayoría de reportes funcionan igual:

1. Pulsa **Mostrar filtros**, si los filtros están ocultos.
2. Elige el **Periodo**:

| Periodo | Qué eliges |
|---|---|
| **Por mes** | Un mes en **Mes de**. Es el que viene elegido, con el mes actual. |
| **Entre meses** | Un rango de meses en **Mes de** y **Mes al**. |
| **Por fecha** | Un solo día en **Fecha del**. |
| **Entre fechas** | Un rango de días en **Fecha del** y **Fecha al**. |

3. Elige los demás filtros que necesites, como la **Sucursal**, el cliente o el usuario. Los que dejas vacíos no filtran.
4. Pulsa **Buscar**.
5. Descarga el resultado con **Exportar PDF** o **Exportar Excel**. Estos botones aparecen cuando la búsqueda encuentra algo.

:::note Nota
Si tu usuario es **vendedor**, los reportes solo te muestran tus propias ventas.
:::

---

## <i class="ti ti-inbox"></i> Descarga los reportes grandes

Algunos reportes muy grandes no se descargan al momento: el sistema los prepara en segundo plano y te avisa *"El reporte se está procesando; revísalo en la bandeja de descargas."* Pasa con la **Descarga masiva**, con el reporte **Productos** y con los consolidados de más de 500 filas, entre otros.

Haz clic en **Bandeja descarga de reportes**, en la tarjeta **General**, y descarga tu archivo cuando el estado diga **Listo**. Qué reportes llegan ahí, qué significa cada estado y qué hacer si uno se queda en proceso está en la guía [Bandeja de descargas](/docs/app/reportes/bandeja-de-descargas).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No aparece Documentos, Consistencia documentos ni Detracciones.**
Esos reportes no aparecen si tu empresa está en modo **Interno**.

**Pulso Buscar y no aparece nada.**
Algunos reportes piden un dato obligatorio, como el cliente o el producto: el sistema dice, por ejemplo, "Debe seleccionar un cliente". Si no dice nada, amplía el **Periodo**.
