---
title: Venta rápida
description: "Vende en una sola pantalla y cobra por monto: el cliente pide S/ 10 de un producto a granel y el sistema calcula la cantidad. Ideal para grifos, minimarkets y bodegas."
sidebar_position: 5
last_update: 2026-11-02
version: Pro 9 (v9.5)
---

# <i class="ti ti-bolt"></i> Venta rápida

La **Venta rápida** es una versión más simple del [Punto de venta](/docs/app/ventas/punto-de-venta): eliges los productos, el comprobante y el pago **en una sola pantalla**, sin pasar a otra para cobrar.

Su ventaja es la venta **por monto**: si el cliente pide "S/ 10 de arroz" o "S/ 50 de gasolina", escribes el monto y el sistema calcula la cantidad. Por eso es ideal para grifos, minimarkets y bodegas que venden a granel.

:::note Antes de empezar
Abre tu caja: sin caja abierta, el sistema no te deja entrar a la venta rápida. Mira [Abrir caja](/docs/usuario/abrir-caja).
:::

---

## <i class="ti ti-scale"></i> 1. Prepara tus productos a granel

Para vender un producto por monto, actívale **Calcular cantidad por precio**. Haz clic en **Productos/Servicios**, luego en **Productos**, y crea o edita el producto:

<img class="only-light" src="img/venta-rapida-producto.png" alt="Ventana Nuevo Producto con la Unidad en Kilos (1) y la casilla Calcular cantidad por precio marcada (2)">
<img class="only-dark" src="img/venta-rapida-producto-dark.png" alt="Ventana Nuevo Producto con la Unidad en Kilos (1) y la casilla Calcular cantidad por precio marcada (2)">

1. **Unidad:** Elige una unidad que se pueda fraccionar: **Kilos**, **Litros**, **Metros** o galones.
2. **Calcular cantidad por precio:** Márcala. Esta casilla solo aparece con esas unidades.

El **Precio Unitario** es el precio por unidad; por ejemplo, S/ 4.50 el kilo.

---

## <i class="ti ti-bolt"></i> 2. Vende

Haz clic en **Ventas** en el menú lateral y luego en **Venta rápida**. Pulsa **Todos** para ver tus productos.

<img class="only-light" src="img/venta-rapida-pantalla.png" alt="Venta rápida con el producto a granel en kilos (1), Boleta, Factura y N. Venta (2), el cliente (3), la línea con el monto S/ 10 y la cantidad calculada de 2.2222 kg (4), Pagos (5), Ingrese monto y Vuelto (6) y Pagar (7)">
<img class="only-dark" src="img/venta-rapida-pantalla-dark.png" alt="Venta rápida con el producto a granel en kilos (1), Boleta, Factura y N. Venta (2), el cliente (3), la línea con el monto S/ 10 y la cantidad calculada de 2.2222 kg (4), Pagos (5), Ingrese monto y Vuelto (6) y Pagar (7)">

1. **Producto:** Tócalo para agregarlo. También puedes escribir en **Buscar productos** o activar **Buscar con escaner de código de barras**.
2. **Boleta**, **Factura** o **N. Venta:** El comprobante que vas a emitir.
3. **Seleccionar Cliente:** Escribe su nombre o documento. Con el ícono de la persona con **+** registras uno nuevo. Para una factura, el cliente necesita RUC.
4. **Línea del producto:** Escribe el **monto** que pide el cliente en el recuadro de la izquierda; por ejemplo, `10`. El sistema calcula la cantidad: S/ 10.00 ÷ S/ 4.50 = **2.2222 kg**. Para los demás productos, usa **−** y **+**.
5. **Pagos:** Elige el método de pago (**Efectivo**, Yape, tarjeta…), su destino y una referencia. Con **[+ Agregar]** sumas otro método si el cliente paga con dos. Si no lo cambias, la venta se cobra en efectivo.
6. **Ingrese monto:** Lo que te entrega el cliente. Al lado ves el **Vuelto**.
7. **Pagar:** Emite el comprobante.

Al pagar, ves la ventana **Venta registrada**, igual que en el punto de venta: desde ahí lo envías por correo o WhatsApp, o lo imprimes. Mira [Entrega el comprobante](/docs/app/ventas/punto-de-venta#3-entrega-el-comprobante). Con **Cancelar Venta** limpias la pantalla sin vender.

---

## <i class="ti ti-gas-station"></i> Si tienes un grifo

Si tu empresa tiene activo el giro **Grifos**, la venta rápida muestra solo los productos con **Calcular cantidad por precio**, como tus combustibles. Así el despachador no tiene que buscar entre todo el catálogo. Los demás productos los encuentras con **Buscar productos**.

El giro se activa en [Giro de negocio](/docs/app/configuracion/empresa/giro-de-negocio), en la pestaña **Grifos**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿En qué se diferencia del Punto de venta?**
La venta rápida tiene todo en una pantalla y te deja vender por monto. El [Punto de venta](/docs/app/ventas/punto-de-venta) tiene una pantalla de cobro aparte, con montos sugeridos para el vuelto y más opciones, como propinas.

**Escribo el monto, pero no cambia la cantidad.**
El producto no tiene activa **Calcular cantidad por precio**, o su unidad no es Kilos, Litros, Metros ni galones. Revisa el paso 1.

**¿Qué es la etiqueta Vendeya junto a Venta rápida en el menú?**
Abre **Vendeya**, una aplicación aparte para vender desde un punto de venta o un autoservicio. Se abre en otra pestaña.
