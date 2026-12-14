---
title: Comprar en la tienda con el plugin
description: "Flujo completo de compra del cliente en WooCommerce: selección, checkout con DNI/RUC y generación de comprobante."
sidebar_position: 3
---

# <i class="ti ti-shopping-cart"></i> Comprar en la tienda con el plugin

Este tutorial describe el recorrido del comprador desde el catálogo de productos de WooCommerce hasta la emisión automatizada de Boletas y Facturas.

---

## 🛒 1. Catálogo y Carrito de Compras

1. El comprador navega en la tienda online y añade productos al carrito.

![Catálogo de la tienda](img/plugin-uso.png)
![Añadir al carrito](img/plugin-uso-2.png)

2. En la vista del **Carrito**, el cliente revisa precios, cantidades, subtotales y hace clic en **Finalizar compra**.

![Vista de carrito](img/plugin-uso-3.png)
![Finalizar compra](img/plugin-uso-4.png)

---

## 💳 2. Formulario de Checkout y Autocompletado

1. En el formulario de pago (*Checkout*), el usuario ingresa sus datos y selecciona el tipo de documento:
   - **DNI:** Para emisión de Boleta de Venta Electrónica.
   - **RUC:** Para emisión de Factura Electrónica.

![Checkout](img/plugin-uso-5.png)

2. Al ingresar el documento y cambiar de campo (o presionar Enter), el plugin consulta en tiempo real a la API y autocompleta nombres, apellidos o razón social y dirección fiscal.

![Datos cargados](img/plugin-uso-6.png)

3. El cliente confirma el comprobante a generar:

![Selección de comprobante](img/plugin-uso-7.png)

---

## 🚀 3. Confirmación y Procesamiento de la Orden

1. El cliente revisa el resumen final y selecciona su método de pago (pasarela de pagos, transferencia, etc.).

![Resumen final](img/plugin-uso-8.png)

2. Al pulsar **Realizar el pedido**, WooCommerce registra la orden y el plugin despacha los datos a la API de Facturalo Perú.

![Pedido procesado](img/plugin-uso-9.png)
![Página de orden recibida](img/plugin-uso-10.png)
