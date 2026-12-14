---
title: Gestiona tus pedidos
description: "Atiende los pedidos de tu tienda virtual: confirma el pago, avanza el envío y el pedido, genera el comprobante, registra el código de seguimiento y personaliza los estados."
sidebar_position: 5
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-clipboard-list"></i> Gestiona tus pedidos

Cada compra de tu tienda virtual llega como un **pedido**. Lo atiendes cambiando sus estados: al cambiarlos, el sistema genera el comprobante, descuenta el stock o avisa al cliente, según cómo esté configurado cada estado.

---

## <i class="ti ti-list-details"></i> 1. Revisa tus pedidos

Haz clic en **Tienda Virtual** en el menú lateral y luego en **Pedidos**:

<img class="only-light" src="img/tv-pedidos.png" alt="Pedidos con Gestionar estados (1), el pedido 091101 de Lucía Ramírez Torres (2), su Medio Pago (3), el Estado de pago, de envío y de pedido (4), el Código de seguimiento (5), el Documento BB01-451 (6) y Opciones (7)">
<img class="only-dark" src="img/tv-pedidos-dark.png" alt="Pedidos con Gestionar estados (1), el pedido 091101 de Lucía Ramírez Torres (2), su Medio Pago (3), el Estado de pago, de envío y de pedido (4), el Código de seguimiento (5), el Documento BB01-451 (6) y Opciones (7)">

1. **Gestionar estados:** Configura los estados (paso 3).
2. **# Pedido** y **Cliente:** Haz clic en ellos para ver el detalle: productos, datos del cliente y totales.
3. **Medio Pago:** Cómo pagó o pagará; por ejemplo, **EFECTIVO** para pago contra entrega.
4. **Estado de pago**, **Estado de envío** y **Estado de pedido:** Cámbialos desde la misma lista.
5. **Código de seguimiento:** Registra el código de la agencia que lleva el pedido; por ejemplo, `OLVA-123456`.
6. **Documento:** El comprobante del pedido, cuando ya se generó; por ejemplo, **BB01-451**.
7. **Opciones:** Imprime el comprobante o envíalo. Si el pedido tiene nota de venta, al lado aparece **Generar guía**, para crear su guía de remisión.

Con **Mostrar filtros** buscas un pedido por su código o su comprobante, o filtras por **Estado**.

---

## <i class="ti ti-arrows-right"></i> 2. Atiende un pedido

Con los estados que trae el sistema, un pedido con pago contra entrega se atiende así:

1. Llega con **Pago pendiente**, **Preparando pedido** y **Nuevo pedido**.
2. Cuando el cliente paga, cambia el **Estado de pago** a **Pago completado**: el sistema genera el comprobante (por ejemplo, la boleta **BB01-451**) y abre su ventana para imprimirlo o enviarlo.
3. Avanza el **Estado de envío**: **Listo para recojo** o **En camino**, y luego **Entregado**. **Listo para recojo** le avisa al cliente por correo.
4. Cierra el **Estado de pedido** con **Completado**.

Si el pedido no va, cambia el **Estado de pedido** a **Cancelado**: el sistema pide confirmación, anula el pedido y devuelve el stock (y anula la nota de venta, si existe).

:::note Nota
Los pedidos pagados con tarjeta (Culqi, Mercado Pago o Izipay) ya llegan con **Pago completado** y su comprobante.
:::

---

## <i class="ti ti-adjustments"></i> 3. Personaliza los estados

Pulsa **Gestionar estados**:

<img class="only-light" src="img/tv-estados.png" alt="Estados del pedido con los grupos de pago, envío y pedido (1), el nombre y el color del estado (2), las acciones automáticas del sistema (3) y Nuevo estado (4)">
<img class="only-dark" src="img/tv-estados-dark.png" alt="Estados del pedido con los grupos de pago, envío y pedido (1), el nombre y el color del estado (2), las acciones automáticas del sistema (3) y Nuevo estado (4)">

1. **Estados de pago**, **de envío** y **de pedido:** Arrastra los estados para cambiar su orden: es el orden que ve el cliente.
2. **Nombre del estado**, **Color del estado** y **Tipo de estado:** Cómo se llama, su color y en qué columna de la lista aparece.
3. **Acciones automáticas del sistema:** Qué pasa al elegir ese estado:

| Acción | Qué hace |
|---|---|
| **Descontar stock** | Descuenta los productos; te pide de qué almacén sale cada uno. |
| **Generar comprobante** | Genera la boleta, factura o nota de venta del pedido. Solo un estado puede tenerla. |
| **Enviar email al cliente** | Le avisa al cliente el nuevo estado de su pedido. |
| **Bloquear devoluciones** | No permite devoluciones del pedido. |
| **Anular pedido** | Anula el pedido y devuelve el stock. |

En los estados de pedido también marcas **Usar como estado inicial** (con el que llega cada pedido) y **Usar como estado final**.

4. **Nuevo estado:** Escribe el nombre y pulsa **Nuevo estado** para crear uno; por ejemplo, `Esperando transferencia`.

Pulsa **Listo** para guardar cada estado. Un estado no se puede eliminar si tiene pedidos.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Cambié el estado y no se generó el comprobante.**
Revisa que el estado tenga **Generar comprobante** y que tu sucursal tenga serie de boleta, factura o nota de venta. Si falta, el sistema dice "No hay series disponibles para generar el comprobante".

**¿El pedido descuenta stock al llegar?**
Solo si el estado inicial tiene **Descontar stock**. El comprobante, al generarse, siempre descuenta el stock, sin descontarlo dos veces.
