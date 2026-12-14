---
title: Pedidos y guías
description: "Consulta los pedidos de un cliente o de un vendedor, el consolidado de productos pedidos y qué productos salieron en tus guías de remisión."
sidebar_position: 7
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-truck-delivery"></i> Pedidos y guías

Estos reportes están en las tarjetas **Pedidos** y **Guias** de la [pantalla de reportes](/docs/app/reportes/pantalla-de-reportes).

---

## <i class="ti ti-clipboard-list"></i> Pedidos

Los [pedidos de Preventa](/docs/app/preventa/pedidos) de un cliente o de un vendedor. Los dos reportes tienen los mismos filtros:

- **Tipo de rango:** **Fecha emisión** o **Fecha entrega**, con **Fecha del** y **Fecha al**. Empiezan con el mes actual.
- **Estado:** **Todos** o un estado en particular.
- **Cliente** o **Vendedor:** Elige uno de los dos; si eliges uno, el otro se limpia. Es obligatorio: sin ninguno, el sistema dice "Debe seleccionar un cliente o vendedor".

Pulsa **Buscar**:

- **General:** Cada pedido con su **F. Emisión**, **F. Entrega**, **N° Pedido**, el cliente o vendedor, el **Monto** y el **Estado**.
- **Consolidado de items:** Cada producto pedido, con su **Cantidad** y su **Monto**. Con **Ver totales por producto** sumas cada producto en una sola fila y lo descargas.

Descárgalos con **Exportar PDF** o **Exportar Excel**.

---

## <i class="ti ti-truck"></i> Guías

Qué productos salieron en tus guías de remisión. Haz clic en **Consolidado de items**, en la tarjeta **Guias**:

<img class="only-light" src="img/reporte-guias.png" alt="Consulta de guías por producto con Clientes (1), Productos (2), Fecha de envio (3), Filtra por numeración (4), Buscar (5) y la guía con su Producto y Cantidad (6)">
<img class="only-dark" src="img/reporte-guias-dark.png" alt="Consulta de guías por producto con Clientes (1), Productos (2), Fecha de envio (3), Filtra por numeración (4), Buscar (5) y la guía con su Producto y Cantidad (6)">

1. **Clientes:** Para ver las guías de un cliente. Al lado, **Vendedores** (quien registró la guía).
2. **Productos:** Para seguir un producto.
3. **Fecha de envio:** El periodo, por la **fecha de traslado** de la guía; por ejemplo, **Por mes** en `11/2026`. También puedes elegir la **Sucursal**.
4. **Filtra por numeración:** Márcalo para buscar un rango de números de guía con **Desde número** y **Hasta número**.
5. **Buscar:** La tabla empieza vacía.
6. **Tabla:** Una fila por producto de cada guía, con su **Número**, su **Estado**, la **Orden de pedido** y la **Cantidad**; por ejemplo, la guía `TT01-1` con 24 **Aceite Primor 1 L** y 20 **Arroz Costeño Extra 5 kg**.

Descárgalo con **Exportar Excel** o **Exportar PDF**, o suma cada producto con **Ver totales por producto**. Si hay más de 500 filas, el archivo se prepara en la [Bandeja de descargas](/docs/app/reportes/bandeja-de-descargas).

:::note Nota
El reporte incluye todas las guías, también las anuladas o rechazadas: revisa la columna **Estado**.
:::
