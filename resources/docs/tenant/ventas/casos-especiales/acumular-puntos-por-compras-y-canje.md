---
title: Acumular puntos y canjearlos como descuento
sidebar_label: Acumular y canjear puntos
description: "Configura el sistema de puntos: tus clientes acumulan puntos en cada compra y los canjean como descuento en el POS, en una boleta o factura o en una nota de venta."
sidebar_position: 6
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-gift"></i> Acumular puntos y canjearlos como descuento

Con el sistema de puntos tus clientes acumulan puntos en cada compra y luego los usan como **descuento en soles** en otra venta. Funciona en el [Punto de venta](/docs/app/ventas/punto-de-venta), en [Nuevo comprobante](/docs/app/ventas/emitir-boleta-o-factura) y en [Notas de venta](/docs/app/ventas/notas-de-venta).

Por ejemplo, con 1 punto por cada S/ 1 y 10 puntos por S/ 1.00 de descuento, **María Fernanda Salazar Ríos** canjea 100 de sus puntos y paga S/ 10.00 menos.

:::info Antes de empezar
- Solo acumulan y canjean puntos los **clientes registrados**. Con **Clientes - Varios** no se ganan ni se usan puntos.
- Todos los productos de pago admiten el descuento por puntos: no necesitas marcar nada en cada producto.
:::

---

## <i class="ti ti-settings"></i> 1. Configura el sistema de puntos

Haz clic en **Configuración y más** en el menú lateral y abre [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#sistema-por-puntos). En la pestaña **Extra**, busca la tarjeta **Sistema por puntos**:

<img class="only-light" src="img/puntos-01.png" alt="Tarjeta Sistema por puntos con Habilitar sistema por puntos (1), Monto de venta (2) y N° de puntos (3), y en Descuento por puntos: Puntos (4), Equivalen a S/ (5), Mínimo de puntos para canjear (6) y Tope de descuento por venta (7)">
<img class="only-dark" src="img/puntos-01-dark.png" alt="Tarjeta Sistema por puntos con Habilitar sistema por puntos (1), Monto de venta (2) y N° de puntos (3), y en Descuento por puntos: Puntos (4), Equivalen a S/ (5), Mínimo de puntos para canjear (6) y Tope de descuento por venta (7)">

1. **Habilitar sistema por puntos:** Activa los puntos.
2. **Monto de venta:** Cada cuántos soles se ganan puntos; por ejemplo, `1.00`.
3. **N° de puntos:** Cuántos puntos se ganan por ese monto; por ejemplo, `1.00`. Así, el cliente gana 1 punto por cada S/ 1. Los puntos se redondean hacia abajo: una compra de S/ 36.90 da 36 puntos.
4. **Puntos:** Cuántos puntos canjea el cliente para obtener el descuento de al lado; por ejemplo, `10`.
5. **Equivalen a S/:** Cuánto valen esos puntos en soles; por ejemplo, `S/ 1.00`. Así, 10 puntos equivalen a S/ 1.00.
6. **Mínimo de puntos para canjear:** Lo mínimo que necesita el cliente para usar sus puntos; por ejemplo, `50`. Deja `0` si no quieres un mínimo.
7. **Tope de descuento por venta (%):** Lo máximo que se puede descontar con puntos en una venta. Con `50`, una venta de S/ 100 baja como máximo S/ 50.

Cada cambio se guarda solo; no hay botón **Guardar**.

:::warning Advertencia
Si **Equivalen a S/** está en `0`, tus clientes acumulan puntos pero **no pueden canjearlos**. En la venta verás el aviso "Canje de puntos deshabilitado: configure cuántos soles equivalen los puntos…".
:::

---

## <i class="ti ti-trending-up"></i> 2. Así acumulan puntos tus clientes

No tienes que hacer nada: al emitir una **boleta**, **factura** o **nota de venta** a un cliente registrado, el sistema le suma los puntos de esa compra. Antes de cobrar ves cuántos ganará en **Puntos por la compra**.

- Los puntos se calculan sobre lo que el cliente **realmente paga**: si canjea puntos, gana puntos solo por el monto que quedó.
- Si conviertes una nota de venta en boleta o factura, los puntos no se suman dos veces: ya los ganó con la nota de venta.

---

## <i class="ti ti-device-desktop"></i> 3. Canjea puntos en el POS

En el [Punto de venta](/docs/app/ventas/punto-de-venta), agrega los productos, elige al cliente en **Seleccione un cliente** y pulsa **PAGAR**. En la pantalla de cobro, tarjeta **Puntos**:

<img class="only-light" src="img/puntos-02.png" alt="Tarjeta Puntos de la pantalla de cobro con los Puntos acumulados (1), los Puntos por la compra (2), Canjear puntos con el máximo (3) y el Descuento por puntos de S/ 10.00 por 100 puntos (4)">
<img class="only-dark" src="img/puntos-02-dark.png" alt="Tarjeta Puntos de la pantalla de cobro con los Puntos acumulados (1), los Puntos por la compra (2), Canjear puntos con el máximo (3) y el Descuento por puntos de S/ 10.00 por 100 puntos (4)">

1. **Puntos acumulados:** Los puntos del cliente; por ejemplo, 1020.
2. **Puntos por la compra:** Los que ganará con esta venta.
3. **Canjear puntos:** Cuántos usa; por ejemplo, `100`. Al lado ves el máximo que puede canjear en esta venta, según el tope.
4. **Descuento por puntos:** El descuento en soles; por ejemplo, S/ 10.00. El total de la venta baja.

Cobra como siempre y pulsa **CONFIRMAR PAGO**.

:::note Nota
El descuento por puntos se aplica en la pantalla de cobro. Si vuelves al carrito, se borra y tienes que escribirlo de nuevo.
:::

---

## <i class="ti ti-file-invoice"></i> 4. Canjea puntos en un comprobante o una nota de venta

En [Nuevo comprobante](/docs/app/ventas/emitir-boleta-o-factura), al elegir el cliente aparecen sus puntos debajo:

<img class="only-light" src="img/puntos-04.png" alt="Nuevo comprobante a Distribuidora El Progreso S.A.C. con los Puntos acumulados (1), los Puntos por la compra (2), Canjear puntos con el máximo (3) y el Descuento por puntos de S/ 10.00 por 100 puntos (4)">
<img class="only-dark" src="img/puntos-04-dark.png" alt="Nuevo comprobante a Distribuidora El Progreso S.A.C. con los Puntos acumulados (1), los Puntos por la compra (2), Canjear puntos con el máximo (3) y el Descuento por puntos de S/ 10.00 por 100 puntos (4)">

1. **Puntos acumulados:** Los puntos del cliente; por ejemplo, 1776.
2. **Puntos por la compra:** Los que ganará con esta venta.
3. **Canjear puntos:** Cuántos usa, con el máximo al lado.
4. **Descuento por puntos:** El descuento en soles. El total se actualiza solo.

En una [nota de venta](/docs/app/ventas/notas-de-venta), **Canjear puntos** está encima de **TOTAL A PAGAR**. Solo aparece al **crear** la nota de venta, no al editarla.

El descuento se reparte entre los productos de la venta y sale en el PDF como "Desc. por N puntos", junto a los puntos acumulados y los ganados en la compra.

---

## <i class="ti ti-user-search"></i> 5. Revisa los puntos de un cliente

En [Clientes](/docs/app/clientes/clientes), la columna **Puntos acumulados** muestra el saldo de cada cliente. Haz clic en su nombre y abre la pestaña **Puntos**:

<img class="only-light" src="img/puntos-03.png" alt="Pestaña Puntos de la ficha del cliente con los puntos Acumulados (1), Canjeados (2) y el Saldo con su valor en soles (3)">
<img class="only-dark" src="img/puntos-03-dark.png" alt="Pestaña Puntos de la ficha del cliente con los puntos Acumulados (1), Canjeados (2) y el Saldo con su valor en soles (3)">

1. **Acumulados:** Los puntos ganados y en cuántas compras.
2. **Canjeados:** Los puntos usados y cuánto descuento sumaron.
3. **Saldo:** Los puntos disponibles y su valor en soles. Incluye los ajustes manuales, por eso puede no coincidir con acumulados menos canjeados.

:::tip Consejo
Un **administrador** puede corregir el saldo con **Ajustar**, en la columna **Puntos acumulados** de la lista de clientes. Escribe los puntos (en negativo para restar) y el **Motivo**, que es obligatorio.
:::

---

## <i class="ti ti-gift-card"></i> 6. Canjea un producto por puntos

Además del descuento, puedes entregar un producto a cambio de puntos:

1. En [Registrar un producto](/docs/app/productos/registrar-un-producto#1-llena-los-datos-principales), marca **¿Se puede canjear por puntos?** y escribe el **N° de puntos** que cuesta.
2. Al venderlo en el POS o en Nuevo comprobante aparece la casilla **¿Desea canjearlo por N puntos?**. Márcala y el producto sale sin costo para el cliente.

Puedes usar las dos formas en la misma venta. En las notas de venta no se pueden canjear productos.

---

## <i class="ti ti-arrow-forward"></i> Qué pasa después

- Si **anulas** una venta o SUNAT la **rechaza**, el cliente pierde los puntos que ganó y recupera los que canjeó.
- Una **nota de crédito** descuenta los puntos en proporción a su monto.
- Si **eliminas** o **editas** una venta, los puntos se recalculan solos.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**El campo Canjear puntos aparece desactivado.**
El cliente no tiene puntos suficientes para esta venta, o elegiste **Clientes - Varios**. Con un cliente general verás "Seleccione un cliente identificado para canjear puntos".

**Me sale "Se necesitan al menos N puntos para canjear".**
El cliente no llega al **Mínimo de puntos para canjear** de la configuración.

**Me sale "El descuento por puntos no puede superar el N% del total".**
Pasaste el **Tope de descuento por venta**. Canjea menos puntos.

**¿Clientes - Varios acumula puntos?**
No. Aunque la pantalla muestre **Puntos por la compra**, a un cliente general no se le suman puntos. Registra al cliente para que acumule.
