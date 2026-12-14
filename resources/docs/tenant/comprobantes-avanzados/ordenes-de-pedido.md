---
title: Órdenes de pedido
description: "Prepara el despacho de un pedido con una orden de pedido interna: cliente, direcciones, transportista, placas y productos. Después conviértela en guía de remisión con un clic."
sidebar_position: 4
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-clipboard-list"></i> Órdenes de pedido

La **orden de pedido** es un documento interno para preparar un despacho: qué productos salen, para qué cliente, de dónde a dónde y con qué transportista. **No se envía a SUNAT.** Cuando la mercadería va a salir, conviertes la orden en [guía de remisión](/docs/app/guias-de-remision/guia-de-remision-remitente) sin volver a escribir los datos.

:::info Antes de empezar
Registra al transportista y al conductor: mira [Transportistas, conductores y vehículos](/docs/app/guias-de-remision/transportistas-conductores-y-vehiculos). También puedes crearlos desde la orden con **[+ Nuevo]**.
:::

---

## <i class="ti ti-file-plus"></i> 1. Llena la orden

Haz clic en **Comprobantes avanzados** en el menú lateral, luego en **Ordenes de pedido**, y pulsa **Nuevo**. Todos los campos con asterisco son obligatorios:

<img class="only-light" src="img/orden-pedido-formulario.png" alt="Orden de pedido con Sucursal y fechas (1), Cliente (2), Modo y Motivo de traslado (3), Peso total y Número de paquetes (4), Observaciones (5), Dirección partida (6), Dirección llegada (7), Transportista y Conductor (8), las placas y registros (9), los productos (10) y Generar (11)">
<img class="only-dark" src="img/orden-pedido-formulario-dark.png" alt="Orden de pedido con Sucursal y fechas (1), Cliente (2), Modo y Motivo de traslado (3), Peso total y Número de paquetes (4), Observaciones (5), Dirección partida (6), Dirección llegada (7), Transportista y Conductor (8), las placas y registros (9), los productos (10) y Generar (11)">

1. **Sucursal**, **Fecha de emisión** y **Fecha de traslado:** Elige la sucursal; las fechas empiezan en hoy. Por ejemplo, el traslado para mañana.
2. **Cliente:** Por ejemplo, **Distribuidora El Progreso S.A.C.** Solo aparecen clientes con RUC o DNI.
3. **Modo de translado**, **Motivo de translado** y **Descripción de motivo de traslado:** Por ejemplo, **Transporte público**, **Venta** y `Venta de abarrotes según pedido del cliente`.
4. **Unidad de medida**, **Peso total** y **Número de paquetes:** Por ejemplo, **Kilos**, `125` y `44`.
5. **Observaciones:** Por ejemplo, `Entregar en el almacén de Surco, de 8:00 a 12:00`.
6. **Dirección partida:** **País**, **Ubigeo** y **Dirección** de donde sale; por ejemplo, `Av. Argentina 3250, Cercado de Lima`.
7. **Dirección llegada:** La del cliente; por ejemplo, `Av. Los Próceres 1450, Santiago de Surco`.
8. **Transportista** y **Conductor:** Por ejemplo, **Transportes Rápidos del Sur S.A.C.** y **Julio César Huamán Rojas**.
9. **N° placa del vehiculo**, **N° placa semirremolque** y sus **N° registro:** Los cuatro son obligatorios. La placa se escribe con guion; por ejemplo, `BKX-718`.
10. **Productos:** Pulsa **Agregar Producto**, busca el producto, escribe la **Cantidad** y pulsa **Guardar**. Por ejemplo, 20 **Arroz Costeño Extra 5 kg** y 24 **Aceite Primor 1 L**. Si agregas un producto que ya está, se suma a su cantidad.
11. **Generar:** Aparece cuando hay al menos un producto.

Al generar, el sistema muestra **O. Pedido registrada: OP-1**. Desde esa ventana la imprimes con **Imprimir A4** o la envías por correo o WhatsApp.

---

## <i class="ti ti-truck"></i> 2. Conviértela en guía de remisión

Haz clic en **Ordenes de pedido**:

<img class="only-light" src="img/orden-pedido-lista.png" alt="Lista de órdenes de pedido con Nuevo (1), el Número OP-1 (2), el PDF (3), Generar Guía (4), Editar (5) y Opciones (6)">
<img class="only-dark" src="img/orden-pedido-lista-dark.png" alt="Lista de órdenes de pedido con Nuevo (1), el Número OP-1 (2), el PDF (3), Generar Guía (4), Editar (5) y Opciones (6)">

1. **Nuevo:** Crea otra orden.
2. **Número:** Las órdenes se numeran `OP-1`, `OP-2`…
3. **PDF:** Descarga la orden en A4.
4. **Generar Guía:** Abre una [guía de remisión remitente](/docs/app/guias-de-remision/guia-de-remision-remitente) con la sucursal, el cliente, el modo y el motivo de traslado y los productos de la orden. La **Fecha de traslado**, el **Peso total**, el **Punto de llegada** y el transportista no pasan de la orden: llénalos en la guía antes de emitirla.
5. **Editar:** Corrige la orden.
6. **Opciones:** Vuelve a abrir la ventana para imprimirla o enviarla.

**Generar Guía** y **Editar** desaparecen cuando la orden ya tiene una guía de remisión.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Dice "El campo ubigeo es obligatorio".**
Completa el **Ubigeo** de la dirección de partida y de la de llegada: departamento, provincia y distrito.

**No tengo semirremolque, ¿qué pongo?**
El sistema pide su placa y su registro igual. Consulta con tu transportista qué datos usar.

**No encuentro la orden OP-5 al buscar por Número.**
Busca solo el número, sin `OP-`; por ejemplo, `5`.
