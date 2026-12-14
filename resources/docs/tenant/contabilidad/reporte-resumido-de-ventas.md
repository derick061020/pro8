---
title: Reporte resumido de ventas
sidebar_label: Reporte resumido - Ventas
description: "Mira tus facturas y boletas aceptadas por SUNAT agrupadas por serie, con su rango de números, valor de venta, IGV e importe, y las anuladas aparte."
sidebar_position: 3
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-report-analytics"></i> Reporte resumido de ventas

El **reporte resumido** agrupa tus facturas y boletas por serie: del número tanto al número tanto, cuánto vendiste y cuánto IGV. Es útil para cuadrar tus ventas con tu contador.

---

## <i class="ti ti-search"></i> Busca un periodo

Haz clic en **Contabilidad** en el menú lateral y luego en **Reporte resumido - Ventas**:

<img class="only-light" src="img/reporte-resumido.png" alt="Reporte resumido de ventas del 01/11/2026 al 09/11/2026 con Fecha inicial y Fecha final (1), Buscar (2), Exportar Excel (3), la tabla Confirmados por serie (4) y la tabla Invalidados con la factura anulada (5)">
<img class="only-dark" src="img/reporte-resumido-dark.png" alt="Reporte resumido de ventas del 01/11/2026 al 09/11/2026 con Fecha inicial y Fecha final (1), Buscar (2), Exportar Excel (3), la tabla Confirmados por serie (4) y la tabla Invalidados con la factura anulada (5)">

1. **Fecha inicial** y **Fecha final:** Por ejemplo, del `01/11/2026` al `09/11/2026`. Las dos son obligatorias.
2. **Buscar:** Muestra el reporte.
3. **Exportar Excel:** Descarga las dos tablas en Excel.
4. **CONFIRMADOS:** Las facturas (**FAC**) y boletas (**BV**) **aceptadas** por SUNAT, una fila por serie, con el **N° Inicial**, el **N° Final**, el **Valor venta**, el **IGV**, el **ICBPER** y el **Importe**. La fila **Total** suma todo. Las ventas en dólares se pasan a soles con su tipo de cambio.
5. **INVALIDADOS:** Las facturas y boletas **anuladas**, por serie, con sus números y su importe; por ejemplo, la factura `FF01-222` por S/ 85.00.

:::note Nota
El reporte no incluye los comprobantes que todavía no están aceptados (registrados, enviados u observados), las notas de crédito y débito ni las notas de venta.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Pulso Buscar y no pasa nada.**
Elige la **Fecha inicial** y la **Fecha final**: las dos son obligatorias.

**Una serie aparece con 0 en todo.**
Esa serie tiene comprobantes en otras fechas, pero ninguno aceptado en el periodo que elegiste.

**El total no coincide con mis ventas del Dashboard.**
El reporte solo suma facturas y boletas aceptadas. Las notas de venta, las notas de crédito y los comprobantes pendientes de envío no entran. Revisa los pendientes en [Comprobantes pendientes](/docs/app/comprobantes-pendientes/comprobantes-no-enviados).
