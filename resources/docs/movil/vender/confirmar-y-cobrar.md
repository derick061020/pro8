---
title: Confirmar y cobrar la venta
sidebar_label: 3. Confirmar y cobrar
icon: cash-register
sidebar_position: 3
description: "Cómo confirmar una venta en la app Búho: tipo de comprobante, cliente, pago al contado o a crédito, dividir el cobro, información adicional y Finalizar venta."
updated: 2026-11-10
---

# Confirmar y cobrar la venta

Después de **Continuar venta** llegas a **Confirmar venta**. Revisa cada bloque de arriba hacia abajo y toca **Finalizar venta**.

<img class="only-light" src="img/app-pro-confirmar.png" alt="Confirmar venta: tipo de comprobante (01), cliente (02), productos (03), pago con condición y métodos (04), información adicional (05) y Finalizar venta">
<img class="only-dark" src="img/app-pro-confirmar-dark.png" alt="Confirmar venta: tipo de comprobante (01), cliente (02), productos (03), pago con condición y métodos (04), información adicional (05) y Finalizar venta">

## 01. Tipo de comprobante (Pro)

Elige **Boleta**, **Factura** o **Nota** de venta. Cada tarjeta muestra su serie; si un tipo tiene varias series, aparecen para que elijas una. Solo ves los tipos que tu usuario y tu local tienen habilitados.

En **Lite** este bloque no aparece: siempre se emite **nota de venta**.

## 02. Cliente

Por defecto la venta va a **Clientes - Varios**. Toca el bloque para elegir otro cliente.

:::warning Factura
La **factura** necesita un cliente con **RUC de 11 dígitos**. Si eliges uno sin RUC, la app muestra *"Las facturas requieren un cliente con RUC"* y no te deja finalizar.
:::

## 03. Productos

Muestra cuántos productos llevas y el total. Toca **Ver** para volver al carrito y corregir algo.

## 04. Pago

**Condición de pago:**

- **Contado**: elige el **método de pago** (Efectivo, Yape, tarjeta, transferencia…). En **Pro** puedes **tocar varios** para dividir el cobro; la app muestra cuánto falta asignar o cuánto te pasaste.
- **Crédito**:
  - **Pro:** indica la **fecha de vencimiento**.
  - **Lite:** puedes registrar un **abono inicial**; la app calcula el **saldo pendiente**.

<img class="only-light" src="img/app-lite-confirmar-credito.png" alt="Confirmar venta en Lite: cliente (01), productos (02), pago a crédito con el abono inicial (1) y el saldo pendiente (2)">
<img class="only-dark" src="img/app-lite-confirmar-credito-dark.png" alt="Confirmar venta en Lite: cliente (01), productos (02), pago a crédito con el abono inicial (1) y el saldo pendiente (2)">

1. **Abono inicial (opcional)**: lo que el cliente paga hoy.
2. **Saldo pendiente**: lo que queda por cobrar. Lo cobras después desde [Ventas](/docs/movil/vender/listado-de-ventas).

## 05. Información adicional

Toca **Añadir** para agregar **Orden de compra** u **Observaciones** (se imprimen en el comprobante). Los negocios de grifo también ven **N° Placa**.

En **Pro**, si emites una **factura**, aquí está la opción **¿Operación sujeta a detracción?** para completar los datos de la detracción.

## Finaliza la venta

Revisa el total al pie y toca **Finalizar venta**. Llegas al [comprobante emitido](/docs/movil/vender/comprobante-emitido).

## Si no puedes finalizar

| Mensaje | Qué hacer |
|---|---|
| *La factura requiere un cliente con RUC (11 dígitos).* | Elige un cliente con RUC o cambia a boleta. |
| *Sin serie* | Pide a tu administrador una serie para ese comprobante en tu local. |
| *Faltan S/ … por asignar* | Reparte todo el total entre los métodos de pago. |
| *No hay una caja abierta.* | **Pro:** abre una caja desde el módulo **Caja**. |
| *No se pudo emitir* | Revisa tu conexión y toca reintentar. |
