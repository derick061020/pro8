---
title: Antes de empezar
description: "Movimientos de stock"
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Inventario: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Movimientos de stock: traslados entre almacenes, ajuste a stock real (inventario físico) e ingresos/salidas por motivo. Para **consultar** stock usa los endpoints de productos.

- Los productos con **lotes o series** no se trasladan ni se ajustan por estos endpoints (`success: false`).
- Motivos de ingreso/salida (`inventory_transaction_id`): obtén la lista con **Catálogos de inventario** (`adjust_reasons`).

**Consultas de inventario** (kardex, stock, traslados, devoluciones, series y lotes):

- **Kardex** (`inventory/kardex`): movimientos de un producto con saldo acumulado, consistente entre páginas.
- **Stock** (`inventory/stock`, `items/{id}/stock`): stock por almacén y de un producto en todos los almacenes.
- **Traslados** (`inventory/transfers`): listar, ver y revertir (eliminar) los traslados; para crear uno usa **Trasladar productos entre almacenes**.
- **Devoluciones** (`inventory/devolutions`): salidas con motivo (p. ej. devolución al proveedor) que descuentan stock.
- **Series y lotes** (`item-lots`, `item-lots-groups`).

Un vendedor solo consulta el almacén de su establecimiento; un administrador, todos. Estos endpoints responden `{success, data, pagination?}` y los errores con el código HTTP real (`403`, `404`, `409`, `422`).
