---
title: Reportes de ventas
description: "Consulta tus comprobantes, notas de venta, cotizaciones, detracciones y propinas de un periodo, las compras de un cliente y cada cuánto vuelve a comprarte."
sidebar_position: 2
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-receipt"></i> Reportes de ventas

Estos reportes están en la tarjeta **Ventas** de la [pantalla de reportes](/docs/app/reportes/pantalla-de-reportes). Los filtros funcionan igual en todos: mira [Filtra y exporta](/docs/app/reportes/pantalla-de-reportes#filtra-y-exporta).

---

## <i class="ti ti-file-invoice"></i> Documentos

Tus facturas, boletas y notas de crédito y débito de un periodo, con sus totales. Haz clic en **Documentos**:

<img class="only-light" src="img/reporte-documentos.png" alt="Reporte Documentos con Mostrar columnas (1), Periodo (2), Sucursal (3), Tipo de documento (4), Clientes (5), Tipo de usuario (6), Buscar (7), Exportar PDF y Exportar Excel (8) y la tabla con sus totales (9)">
<img class="only-dark" src="img/reporte-documentos-dark.png" alt="Reporte Documentos con Mostrar columnas (1), Periodo (2), Sucursal (3), Tipo de documento (4), Clientes (5), Tipo de usuario (6), Buscar (7), Exportar PDF y Exportar Excel (8) y la tabla con sus totales (9)">

1. **Mostrar columnas:** Elige qué columnas ver; por ejemplo, **Forma de pago**, **Ruc** o **Placa**. El sistema recuerda tu elección.
2. **Periodo:** Por ejemplo, **Por mes** en `11/2026`.
3. **Sucursal:** Déjala vacía para ver todas.
4. **Tipo de documento:** **Factura**, **Boleta**, **Nota de crédito**, **Nota de débito** o **Nota de venta**. Si lo dejas vacío, salen todos los comprobantes electrónicos; las notas de venta solo salen si eliges **Nota de venta**.
5. **Clientes:** Para ver las ventas de un cliente.
6. **Tipo de usuario:** **Registrado por** (quien emitió) o **Vendedor asignado**. Al lado eliges el usuario.
7. **Buscar.**
8. **Exportar PDF**, **Exportar PDF Simple** y **Exportar Excel:**
   - **Formato estándar:** Descarga el archivo al momento.
   - **Formato dinámico:** Usa las columnas que elegiste y se prepara en la [Bandeja de descargas](/docs/app/reportes/bandeja-de-descargas).
   - **C. Electrónico:** Envía el reporte por correo.
9. **Totales PEN** y **Totales USD:** Suman las filas de la página que ves, por moneda.

Los comprobantes **anulados** y **rechazados** salen en la lista con sus montos en `0.00`, y las notas de crédito, en negativo. Con el ojo de **Productos** ves qué se vendió en cada comprobante.

---

## <i class="ti ti-users"></i> Clientes

Todas las facturas y boletas de **un** cliente en un periodo. Elige el **Cliente** y el **Periodo**, y pulsa **Buscar**: ves la **Fecha**, el **Tipo Documento**, la **Serie**, el **Número** y el **Monto** de cada una. Descárgalo con **Exportar Excel**.

Solo salen las facturas y boletas válidas: no salen las anuladas, las rechazadas, las notas de crédito ni las notas de venta.

---

## <i class="ti ti-file-text"></i> Notas de venta y cotizaciones

- **Notas de Venta:** Tus notas de venta con su **Estado pago** (**Pagado** o **Pendiente**), el comprobante en que se convirtieron y sus totales. Con el ojo de **Productos** ves qué se vendió.
- **Cotizaciones:** Tus cotizaciones con su **Estado** y los comprobantes o notas de venta que generaron. Con **Estado** filtras por **Registrado**, **Aceptado** o **Rechazado**.

Las anuladas salen con sus montos en `0.00`. Mira [Notas de venta](/docs/app/ventas/notas-de-venta) y [Cotizaciones](/docs/app/preventa/cotizaciones).

---

## <i class="ti ti-percentage"></i> Detracciones y propinas

- **Detracciones:** Tus comprobantes con detracción: **Comprobante**, **Cliente**, **Constancia Pago** y **Total detracción**. Si subiste la constancia, la descargas con **C. Pago**. Solo filtran el **Periodo** y la **Sucursal**, y no se exporta. Mira [Detracción](/docs/app/ventas/casos-especiales/detraccion).
- **Propinas:** Las propinas registradas en el punto de venta o en el comprobante, con el **Empleado**, el **Documento** y el monto. Elige el **Periodo** y pulsa **Buscar**.

---

## <i class="ti ti-chart-dots"></i> Análisis comercial

Cada cuánto te compra cada cliente y cuándo conviene volver a contactarlo. Haz clic en **Análisis comercial**, en la tarjeta **General**:

<img class="only-light" src="img/reporte-analisis-comercial.png" alt="Análisis comercial con Tipo cliente en TODOS (1), Buscar (2) y por cliente la Primera compra, la Ultima compra, el Tiempo promedio (3) y Contactar el (4)">
<img class="only-dark" src="img/reporte-analisis-comercial-dark.png" alt="Análisis comercial con Tipo cliente en TODOS (1), Buscar (2) y por cliente la Primera compra, la Ultima compra, el Tiempo promedio (3) y Contactar el (4)">

1. **Tipo cliente:** Elige **TODOS**. Si lo dejas vacío, no salen los clientes que no tienen un tipo asignado. También puedes buscar por **RUC Cliente** o por **Tipo producto** (categoría).
2. **Buscar.**
3. **Primera compra**, **Ultima compra** y **Tiempo promedio:** Desde cuándo te compra, su última compra y cada cuánto vuelve. **Cant. Visita** es el número de compras y **Total**, lo que compró. Hay una columna por cada categoría con las unidades que llevó.
4. **Contactar el:** La fecha en que, según su ritmo, debería volver a comprarte.

El reporte no tiene filtro de fechas: usa todo el historial del cliente. Descárgalo con **Exportar Excel**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**El total del reporte Documentos no coincide con mis ventas del mes.**
Los totales de abajo suman solo las filas de la página que ves. Para revisar todo el periodo, descarga el reporte con **Exportar Excel**: trae todas las filas.

**No salen mis notas de venta en Documentos.**
Elige **Nota de venta** en **Tipo de documento**.
