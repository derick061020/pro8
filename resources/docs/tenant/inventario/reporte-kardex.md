---
title: Reporte Kardex
description: "Mira cada entrada y salida de un producto, con el documento que la originó y el saldo después de cada movimiento, y descárgalo en PDF o Excel."
sidebar_position: 5
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-timeline"></i> Reporte Kardex

El kardex es la historia del stock de un producto: cada venta, compra, ingreso, salida, traslado y ajuste, con su documento y el saldo que quedó. Úsalo cuando el stock no cuadra y quieres saber por qué.

Haz clic en **Inventario** en el menú lateral y luego en **Reporte Kardex**:

<img class="only-light" src="img/kardex-general.png" alt="Reporte Kardex con las pestañas General, Por Lotes y Por series (1), Almacén (2), Producto (3), Fecha inicio y Fecha término (4), Buscar (5), Exportar PDF y Exportar Excel (6), el Tipo transacción (7) y el Saldo (8)">
<img class="only-dark" src="img/kardex-general-dark.png" alt="Reporte Kardex con las pestañas General, Por Lotes y Por series (1), Almacén (2), Producto (3), Fecha inicio y Fecha término (4), Buscar (5), Exportar PDF y Exportar Excel (6), el Tipo transacción (7) y el Saldo (8)">

1. **General**, **Por Lotes** y **Por series:** **General** muestra los movimientos. Las otras dos muestran el stock de cada lote, con sus **Dias x vencer**, o el estado de cada serie.
2. **Almacén:** Uno, o **Todos**.
3. **Producto:** Escribe parte del nombre o del código; por ejemplo, `Casino`.
4. **Fecha inicio** y **Fecha término:** Opcionales. Sin fechas, ves toda la historia.
5. **Buscar:** Muestra los movimientos, del más antiguo al más reciente.
6. **Exportar PDF** y **Exportar Excel:** Descargan el kardex.
7. **Tipo transacción:** Qué movió el stock y con qué documento (**Número**).
8. **Saldo:** El stock que quedó después de cada movimiento. El último saldo es el stock de hoy.

En el ejemplo, la **Galleta Casino Menta 6 pq** empezó con 40 unidades de **Stock inicial**, entraron 24 por una **Compra nacional**, salieron 3 por **Mermas**, 10 por un **Traslado** y 2 por un ajuste (**Stock Real**). Saldo final: `49`.

:::note Nota
Si eliges una **Fecha inicio**, el saldo arranca con el stock que había el día anterior, no en cero.
:::

---

## <i class="ti ti-list-search"></i> Qué significa cada tipo de transacción

| Tipo | De dónde viene |
|---|---|
| **Venta** y **Nota de venta** | Tus [boletas, facturas](/docs/app/ventas/emitir-boleta-o-factura) y [notas de venta](/docs/app/ventas/notas-de-venta). |
| **Compra** | Tus [compras](/docs/app/compras/registrar-una-compra). |
| **Stock inicial** | El stock con el que creaste el producto. |
| El motivo que elegiste, como **Compra nacional** o **Mermas** | Un [ingreso o una salida](/docs/app/inventario/movimientos). |
| **Traslado** | Un traslado entre almacenes. Con **Todos** en **Almacén** ves la salida de un almacén y la entrada al otro. |
| **Stock Real** | Un [ajuste de stock](/docs/app/inventario/ajustar-el-stock). |
| **Devolución** | Una [devolución a proveedor](/docs/app/inventario/devolucion-a-proveedor). |

Una boleta o factura emitida desde una nota de venta dice **Ya descontado** en **Salida**: el stock ya salió con la nota de venta, así que no se descuenta dos veces. La columna **NV. Asociada** dice de qué nota de venta viene.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**El saldo del kardex no coincide con el stock del producto.**
Revisa que estés viendo el mismo almacén y que no hayas puesto una **Fecha término** anterior a hoy. Si aun así no coincide, parte del stock se cargó sin dejar movimiento en el kardex; por ejemplo, en una carga de datos antigua. Comunícate con soporte para revisarlo.

**Al exportar dice "El producto es obligatorio".**
Para descargar el kardex, elige primero un **Producto**. Si tiene más de 500 movimientos, el PDF se prepara aparte y lo descargas desde la **Bandeja de descargas**: el ícono de descarga que aparece arriba, junto a las notificaciones.

**¿Dónde veo el valor en soles de mi inventario?**
En el [Reporte Inventario](/docs/app/inventario/reporte-de-inventario), con el costo y la ganancia, o en el [Kardex valorizado](/docs/app/inventario/kardex-valorizado).
