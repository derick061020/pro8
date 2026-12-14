---
title: Devolución a proveedor
description: "Registra la mercadería vencida, dañada o con fallas de fábrica que le devuelves a tu proveedor: sale de tu stock y queda un documento de devolución en PDF."
sidebar_position: 4
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-truck-return"></i> Devolución a proveedor

Cuando le devuelves mercadería a un proveedor, registra la devolución: las unidades salen del almacén de tu sucursal y queda un documento numerado (`DV-1`, `DV-2`…) en PDF para entregarlo junto con la mercadería.

Haz clic en **Inventario** en el menú lateral, luego en **Devolucion a proveedor**, y pulsa **Nuevo**:

<img class="only-light" src="img/devolucion-nueva.png" alt="Nueva devolución con Motivo (1), Fec. Emisión (2), Observación (3), el producto devuelto con su cantidad (4), + Agregar Producto (5) y Generar (6)">
<img class="only-dark" src="img/devolucion-nueva-dark.png" alt="Nueva devolución con Motivo (1), Fec. Emisión (2), Observación (3), el producto devuelto con su cantidad (4), + Agregar Producto (5) y Generar (6)">

1. **Motivo:** **Productos vencidos**, **Productos dañados** o **Productos con errores de Fábrica**.
2. **Fec. Emisión:** Hoy, o la fecha en que entregas la mercadería.
3. **Observación:** Obligatoria. Escribe a qué proveedor le devuelves y por qué; por ejemplo, `Paquetes rotos en la entrega de Lácteos del Sur`.
4. **Productos:** Los que devuelves, con su unidad y cantidad. Quita uno con el tacho.
5. **+ Agregar Producto:** Busca el producto, escribe la **Cantidad** (por ejemplo, `6`) y pulsa **Agregar**. Si el producto maneja lotes, pulsa **[✔ Seleccionar lotes]** y elige de cuál lote sale.
6. **Generar:** Registra la devolución y descuenta el stock.

:::warning Advertencia
La devolución no se vincula a un proveedor ni a una compra: el proveedor solo queda en la **Observación**. Tampoco cambia lo que le debes en [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar).
:::

---

## <i class="ti ti-list-details"></i> Tus devoluciones

En la lista ves la **Fecha Emisión**, el **Usuario** que la registró, el número de la **Devolución**, el **Motivo** y la **Observación**. Con **PDF** descargas el documento.

Las devoluciones no se editan ni se anulan. Si devolviste de más, registra un [ingreso](/docs/app/inventario/movimientos#1-registra-un-ingreso) con el motivo **Devolución recibida**.

En el [Reporte Kardex](/docs/app/inventario/reporte-kardex) la devolución aparece como una salida del producto.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿De qué almacén sale la mercadería?**
Del almacén de la sucursal asignada a tu usuario. Para devolver desde otra sucursal, entra con un usuario de esa sucursal.

**¿Puedo devolver un producto con series?**
Sí. Al agregarlo, elige las series que devuelves: deben ser tantas como la cantidad.
