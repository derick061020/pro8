---
title: Facturar con un consignado
sidebar_label: Consignados
description: "Activa los consignados para indicar en la boleta, factura o nota de venta quién recibe la mercadería y en qué dirección, cuando no es tu cliente."
sidebar_position: 10
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-truck-delivery"></i> Facturar con un consignado

A veces tu cliente compra, pero la mercadería la recibe otra empresa o persona en otra dirección: su almacén, un operador logístico, una sucursal en provincia. Ese que recibe es el **consignado**. Con los consignados activados, eliges en el comprobante quién recibe y dónde, y sale impreso en el PDF.

Por ejemplo, **Distribuidora El Progreso S.A.C.** compra 20 sacos de arroz, pero los recibe **Almacenes del Centro S.A.C.** en **Jr. Ica 820, Huancayo**.

---

## <i class="ti ti-settings"></i> 1. Activa los consignados

Haz clic en **Configuración y más** en el menú lateral y abre [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada). En la pestaña **Visual**, tarjeta **Productos y Stock**:

<img class="only-light" src="img/consignados-config.png" alt="Opción Habilitar consignados activada (1), en la tarjeta Productos y Stock de la pestaña Visual">
<img class="only-dark" src="img/consignados-config-dark.png" alt="Opción Habilitar consignados activada (1), en la tarjeta Productos y Stock de la pestaña Visual">

1. **Habilitar consignados:** Actívalo. Se guarda al momento.

---

## <i class="ti ti-map-pin"></i> 2. Registra al consignado en la ficha del cliente

Cada consignado va unido a una dirección de tu cliente. En [Clientes](/docs/app/clientes/clientes), edita al cliente y abre la pestaña **Dirección**. Pulsa **Agregar dirección** y llena la nueva **Dirección secundaria**:

<img class="only-light" src="img/consignados-cliente.png" alt="Pestaña Dirección de Distribuidora El Progreso con la Dirección secundaria #1: Ubigeo Huancayo (1), Dirección Jr. Ica 820, Huancayo (2), Teléfono (3), ¿Agregar consignado? marcado (4) y el Consignado Almacenes del Centro S.A.C. con [+ Nuevo] (5)">
<img class="only-dark" src="img/consignados-cliente-dark.png" alt="Pestaña Dirección de Distribuidora El Progreso con la Dirección secundaria #1: Ubigeo Huancayo (1), Dirección Jr. Ica 820, Huancayo (2), Teléfono (3), ¿Agregar consignado? marcado (4) y el Consignado Almacenes del Centro S.A.C. con [+ Nuevo] (5)">

1. **Ubigeo:** El distrito donde se entrega; por ejemplo, **Huancayo**.
2. **Dirección:** Dónde recibe el consignado; por ejemplo, `Jr. Ica 820, Huancayo`.
3. **Teléfono:** El del consignado en esa dirección; por ejemplo, `064 231 456`. Sale en el PDF.
4. **¿Agregar consignado?:** Márcalo.
5. **Consignado:** Elige quién recibe. Si no está, pulsa **[+ Nuevo]** y registra su **Tipo Doc. Identidad**, **Número** y **Nombre**; por ejemplo, RUC `20608745123`, `Almacenes del Centro S.A.C.`.

Pulsa **Guardar**. Un mismo consignado puede recibir en varias direcciones, y un cliente puede tener varios consignados.

:::note Nota
Una dirección con consignado ya no aparece en **Dirección** del cliente al emitir, ni como dirección de llegada de las guías: solo se usa para el consignado.
:::

---

## <i class="ti ti-file-invoice"></i> 3. Elige el consignado al emitir

En [Nuevo Comprobante](/docs/app/ventas/emitir-boleta-o-factura) elige al cliente. Si tiene consignados, aparecen dos campos más:

<img class="only-light" src="img/consignados-comprobante.png" alt="Nuevo comprobante a Distribuidora El Progreso S.A.C. (1) con el Consignado Almacenes del Centro S.A.C. (2) y su Dirección Jr. Ica 820, Huancayo (3)">
<img class="only-dark" src="img/consignados-comprobante-dark.png" alt="Nuevo comprobante a Distribuidora El Progreso S.A.C. (1) con el Consignado Almacenes del Centro S.A.C. (2) y su Dirección Jr. Ica 820, Huancayo (3)">

1. **Cliente:** Por ejemplo, **Distribuidora El Progreso S.A.C.**
2. **Consignado:** Quién recibe; por ejemplo, **Almacenes del Centro S.A.C.** Con **[+ Nuevo]** registras otro consignado con su dirección, y queda guardado en la ficha del cliente.
3. **Dirección:** Dónde recibe, entre las direcciones de ese consignado.

Si no eliges un consignado, el comprobante sale normal. En una [nota de venta](/docs/app/ventas/notas-de-venta) los campos son los mismos.

Agrega los productos y pulsa **Generar**. El PDF, en A4 o ticket, lleva la línea **CONSIGNADO** con su documento, nombre, teléfono, dirección y ubigeo; por ejemplo, "20608745123 - ALMACENES DEL CENTRO S.A.C. - 064 231 456 - JR. ICA 820, HUANCAYO, HUANCAYO, HUANCAYO, JUNÍN".

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No me aparece el campo Consignado.**
Revisa que **Habilitar consignados** esté activado y que el cliente tenga al menos un consignado en sus direcciones (paso 2). El primero siempre se registra en la ficha del cliente.

**¿El consignado va a SUNAT?**
No. Solo sale impreso en el PDF del comprobante.
