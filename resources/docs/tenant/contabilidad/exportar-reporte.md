---
title: Exportar reporte
description: "Descarga en Excel tu registro de ventas (formato 14.1) o de compras (formato 8.1) de un mes para entregárselo a tu contador."
sidebar_position: 1
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-spreadsheet"></i> Exportar reporte

Descarga en Excel el **registro de ventas** o el **registro de compras** de un mes, con las columnas de los formatos de SUNAT, para entregárselo a tu contador.

---

## <i class="ti ti-download"></i> Descarga el registro del mes

Haz clic en **Contabilidad** en el menú lateral y luego en **Exportar reporte**:

<img class="only-light" src="img/exportar-reporte.png" alt="Exportar reporte con Periodo (1), Tipo (2), Agregar columna estado - CPE (3) y Generar (4)">
<img class="only-dark" src="img/exportar-reporte-dark.png" alt="Exportar reporte con Periodo (1), Tipo (2), Agregar columna estado - CPE (3) y Generar (4)">

1. **Periodo:** El mes; por ejemplo, `10/2026`. Empieza en el mes actual.
2. **Tipo:** Qué registro descargas (ver la tabla).
3. **Agregar columna estado - CPE:** Solo con **Venta**. Agrega la columna **ESTADO** con el estado de cada comprobante en SUNAT.
4. **Generar:** Descarga el Excel.

| Tipo | Qué trae |
|---|---|
| **Venta** | El registro de ventas (**FORMATO 14.1**): todas tus facturas, boletas y notas de crédito y débito del mes, con la base imponible, el IGV, el ICBPER, el total y, en las notas, el comprobante que modifican. Las ventas en dólares se pasan a soles con su tipo de cambio. |
| **Compra** | El registro de compras (**FORMATO 8.1**): tus compras del mes con factura, boleta o recibo de servicios públicos, con su base imponible, el IGV y el proveedor. |
| **Venta (Grifo)** | Una fila por cada producto vendido en **galones** en facturas y boletas, con la cantidad y el precio por galón. Es para grifos. |

:::note Nota
- Las facturas y boletas **anuladas** o **rechazadas** salen en el registro con sus montos en `0`.
- Las **notas de venta** no salen: no son comprobantes electrónicos.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Qué diferencia hay con Exportar formatos - Sis. Contable?**
**Exportar reporte** te da el registro de ventas o de compras para revisarlo. [Exportar formatos](/docs/app/contabilidad/exportar-a-sistema-contable) te da tus ventas en el formato que importa cada sistema contable, como CONCAR o SISCONT.

**Falta una compra en el registro.**
Revisa su fecha de emisión: el registro trae las compras cuya **fecha de emisión** cae en el mes. Mira [Lista de compras](/docs/app/compras/lista-de-compras).
