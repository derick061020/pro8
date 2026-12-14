---
title: Cobrar con Yape y Plin
sidebar_label: 4. Cobrar con Yape y Plin (Pro)
icon: qrcode
sidebar_position: 4
description: "Cómo cobrar con Yape, Plin, tarjeta o transferencia en la app Búho Pro, y cómo la app detecta los pagos de Yape y Plin en Android."
updated: 2026-11-11
---

# Cobrar con Yape y Plin

En **Pro** cobras con los métodos de pago que tu empresa tiene en el facturador: efectivo, tarjeta, Yape, Plin, transferencia y otros. En **Lite** las ventas se cobran en efectivo.

:::note Dónde se configuran
Los métodos de pago y sus cuentas se configuran en el facturador web, no en la app. Si un método pide una cuenta, regístrala en **Finanzas → Cuentas bancarias** y asígnala al método de pago.
:::

## 1. Elige el método al cobrar

En **Confirmar venta**, con **Contado**, toca el método de pago: **Pago en caja**, **Débito / Crédito**, **Billetera QR** (Yape, Plin) o **Cuenta bancaria**.

- Toca varios para **dividir el cobro**, por ejemplo una parte en efectivo y otra con Yape. La app reparte el total y avisa si falta o sobra.
- Si el método tiene varias cuentas, elige la de destino debajo.

Mira [Confirmar y cobrar](/docs/movil/vender/confirmar-y-cobrar) para el resto de la venta.

## 2. Espera el pago de Yape o Plin (Android)

En un celular **Android**, la app puede leer la notificación de Yape o Plin y avisarte cuando llega el pago:

1. Al elegir **Yape** o **Plin**, el botón cambia a **Esperar pago Yape · S/ …**.
2. Tócalo y pide al cliente que pague. La app muestra *"Esperando pago por Yape…"*.
3. Cuando llega la notificación aparece **Pago recibido** con el nombre de quien pagó y el monto. Si dice **Coincide con la venta**, toca **Confirmar y finalizar venta**. Si dice **Monto distinto al de la venta**, revisa con el cliente o toca **Descartar · seguir esperando**.
4. Si no quieres esperar, toca **Finalizar sin esperar**: la venta se emite con el pago pendiente, y luego lo asignas desde **Pagos recibidos** (paso 4).

:::tip Activa el acceso a notificaciones
La primera vez la app pide *"Activa el acceso a notificaciones para cobrar con Yape automáticamente"*. Toca **Activar acceso →** y permite el acceso a Búho en los ajustes del celular.
:::

## 3. Configura el celular que recibe los pagos

Abre **⋮** arriba a la derecha y toca **Pagos recibidos**, luego el ícono de **ajustes**:

- **Recibir pagos en este equipo**: actívalo solo en un celular, el que recibe las notificaciones de Yape o Plin.
- **Acceso a notificaciones**: debe decir *concedido*. Si no, toca **Conceder**.
- **Desactivar optimización de batería**: recomendado, para que Android no detenga la app.

:::warning Los métodos deben llamarse Yape o Plin
La app reconoce el método por su nombre. Si dice *"Ningún método se llama «Yape» o «Plin»"*, cambia el nombre del método de pago en el facturador.
:::

## 4. Asigna los pagos sueltos

En **Pagos recibidos**, la pestaña **No asignados** muestra los pagos de Yape y Plin que llegaron sin una venta. Toca **Asignar**, busca la venta por número, cliente o monto y toca **Confirmar pago**. Los ya asignados están en **Asignados**.
