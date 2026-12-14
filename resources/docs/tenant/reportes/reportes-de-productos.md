---
title: Reportes de productos
description: "Mira en qué comprobantes salió un producto, cuánto vendiste y ganaste por producto y por marca, el consolidado de unidades vendidas y los productos con poco stock."
sidebar_position: 3
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-package"></i> Reportes de productos

Estos reportes están en la tarjeta **Ventas** de la [pantalla de reportes](/docs/app/reportes/pantalla-de-reportes) y responden preguntas sobre tus productos: dónde se vendieron, cuánto dejaron y cuáles se están acabando.

| Quiero saber… | Reporte |
|---|---|
| En qué comprobantes salió un producto | **Producto - busqueda individual** |
| Cada línea vendida, con su costo y su ganancia | **Productos** |
| Cuántas unidades vendí de cada producto, por cliente o vendedor | **Consolidado de items** |
| Cuánto vendí y gané por marca | **Producto - Marca** |
| Qué productos se están acabando | **Productos por agotarse** |

---

## <i class="ti ti-search"></i> Producto - busqueda individual

Elige el producto en **Productos** y el **Periodo**, y pulsa **Buscar**. Ves cada factura y boleta en que salió: **Fecha**, **Serie**, **Número**, **Cliente**, **Cantidad** y **Monto**. Descárgalo con **Exportar Excel**.

No incluye notas de venta, notas de crédito ni comprobantes anulados o rechazados.

---

## <i class="ti ti-list-details"></i> Productos

Una fila por cada producto vendido en cada comprobante, con su **Total**, su **Total compra** y su **Ganancia**. Elige el **Periodo** y, si quieres, el **Tipo de documento**, el cliente, el producto, la **Marca** o la **Categoría**, y pulsa **Buscar**.

- **Total compra:** El último precio de compra del producto antes de la venta, por la cantidad vendida.
- **Ganancia:** El **Total** menos el **Total compra**.

Los comprobantes anulados y rechazados no salen. **Exportar Excel** y **Exportar PDF** se preparan en la [Bandeja de descargas](/docs/app/reportes/bandeja-de-descargas). Si el reporte es muy grande, en **Registros** eliges cuántas filas va en cada archivo.

---

## <i class="ti ti-stack-2"></i> Consolidado de items

Cuántas unidades de cada producto vendiste en un periodo, por cliente o por vendedor. Haz clic en **Consolidado de items**:

<img class="only-light" src="img/reporte-consolidado.png" alt="Consolidado de items con las fechas (1), Tipo documento (2), Cliente (3), Tipo de usuario (4), Buscar (5), Ver totales por producto (6) y la tabla por producto (7)">
<img class="only-dark" src="img/reporte-consolidado-dark.png" alt="Consolidado de items con las fechas (1), Tipo documento (2), Cliente (3), Tipo de usuario (4), Buscar (5), Ver totales por producto (6) y la tabla por producto (7)">

1. **Fecha del** y **Fecha al:** Empiezan con el mes actual.
2. **Tipo documento:** **Factura**, **Boleta** o **Nota de venta**. Puedes elegir varios.
3. **Cliente:** Para ver lo que compró un cliente.
4. **Tipo de usuario:** **Registrado por** o **Vendedor asignado**, y el usuario. También puedes filtrar por **Serie** y **Sucursal**.
5. **Buscar.**
6. **Ver totales por producto:** Suma cada producto en una sola fila (**Cantidad Total**). Desde esa ventana lo descargas en PDF o Excel, o creas una guía de remisión con **Generar guía**.
7. **Tabla:** Una fila por cada producto de cada comprobante, con su **Cantidad** y su **Total de venta**.

Hasta 500 filas, **Exportar Excel** y **Exportar PDF** descargan al momento; si hay más, se preparan en la Bandeja de descargas.

---

## <i class="ti ti-tags"></i> Producto - Marca

Cuánto vendiste y ganaste por cada marca. El reporte carga solo, con el mes actual:

<img class="only-light" src="img/reporte-marca.png" alt="Ventas por marca con Periodo (1), Marca (2), Buscar (3), Exportar Excel y PDF (4) y las columnas Unidades Vendidas, Valor de venta y Utilidad generada (5)">
<img class="only-dark" src="img/reporte-marca-dark.png" alt="Ventas por marca con Periodo (1), Marca (2), Buscar (3), Exportar Excel y PDF (4) y las columnas Unidades Vendidas, Valor de venta y Utilidad generada (5)">

1. **Periodo:** Por ejemplo, **Por mes** en `11/2026`.
2. **Marca:** **Todas las marcas** o una sola.
3. **Buscar.**
4. **Exportar Excel** y **Exportar PDF.**
5. **Unidades Vendidas**, **Valor de venta** (sin IGV) y **Utilidad generada** de cada marca, con los **TOTALES** al final.

Incluye facturas, boletas y notas de venta. Los productos sin marca no salen: asígnales una en [Registrar un producto](/docs/app/productos/registrar-un-producto).

---

## <i class="ti ti-alert-triangle"></i> Productos por agotarse

Los productos con **20 unidades o menos** en un almacén. El **Estado** dice **Agotado** si ya no hay stock y **Pocas unidades** si queda poco. Con **Aprovisionar** abres una compra nueva.

Elige la **Sucursal** y pulsa **Buscar**. **Fecha del** y **Fecha al** filtran por la fecha en que el producto se registró en el almacén: para ver todos tus productos, elige un rango que empiece antes de tu primer producto.

:::note Nota
Este reporte no usa el **Stock Mínimo** de cada producto. Para ver los productos que llegaron a su mínimo, usa el [Reporte Inventario](/docs/app/inventario/reporte-de-inventario).
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**La Ganancia sale igual al Total.**
El producto no tiene compras registradas antes de la venta. Registra tus [compras](/docs/app/compras/registrar-una-compra) para que el sistema conozca su costo.
