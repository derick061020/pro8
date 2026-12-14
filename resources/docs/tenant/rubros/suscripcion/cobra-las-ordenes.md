---
title: Cobra las órdenes
description: "Marca como pagada cada orden de cobro para emitir su boleta o factura, revisa lo cobrado en Recibos de pago y descarga los comprobantes."
sidebar_position: 4
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-cash-register"></i> Cobra las órdenes

Cada periodo de una suscripción tiene su **orden de cobro**, por ejemplo `SO-0003`. Cuando el cliente paga, marcas la orden como **Pagado** y el sistema emite su comprobante.

:::info Antes de empezar
- Abre tu caja: el pago entra como efectivo a la caja abierta de quien marca la orden. Mira [Caja](/docs/app/finanzas/caja-general).
- Ten series de boleta y factura en tu sucursal: mira [Sucursales y series](/docs/app/configuracion/sucursales-y-series).
:::

---

## <i class="ti ti-clock-dollar"></i> 1. Revisa lo que falta cobrar

Haz clic en **Suscripción** en el menú lateral y luego en **Pagos pendientes**. Ves las órdenes **Pendiente**, **Rechazado** y **Expirado**:

<img class="only-light" src="img/sus-pagos-pendientes.png" alt="Pagos pendientes con la casilla para elegir órdenes (1), Link manual (2), el N° Orden (3), el Estado editable de cada orden (4), las Notificaciones enviadas (5) y Copiar el link de pago (6)">
<img class="only-dark" src="img/sus-pagos-pendientes-dark.png" alt="Pagos pendientes con la casilla para elegir órdenes (1), Link manual (2), el N° Orden (3), el Estado editable de cada orden (4), las Notificaciones enviadas (5) y Copiar el link de pago (6)">

1. **Casilla:** Elige órdenes para enviarles un aviso.
2. **Link manual:** Envía un aviso de pago por correo a las órdenes que marcaste. Mira [Recordatorios de pago](/docs/app/rubros/suscripcion/recordatorios-de-pago).
3. **N° Orden:** Por ejemplo, `SO-0003`, con su fecha de **Emisión**, el **Cliente** y el **Plan**.
4. **Estado:** Cambia el estado de la orden aquí mismo (paso 2).
5. **Notificaciones:** Cuántos avisos se enviaron y cuándo fue el último; por ejemplo, `1 envío`.
6. **Link de pago:** **Copiar** copia la página de la orden para que el cliente la vea y la pague en línea. El pago en línea necesita una pasarela de pagos configurada.

Con **Mostrar filtros** buscas por cliente o plan, o filtras por estado.

---

## <i class="ti ti-circle-check"></i> 2. Marca la orden como pagada

Cuando el cliente te paga, en la columna **Estado** de su orden elige **Pagado**. El sistema:

- Emite una **factura** si el cliente tiene RUC, o una **boleta** si tiene DNI, con la primera serie de tu sucursal, y la envía a SUNAT.
- Registra el pago como **efectivo** en tu caja abierta.

El sistema confirma "Estado actualizado" y la orden sale de esta lista.

:::warning Advertencia
Abre tu caja antes de marcar el pago. Si la caja está cerrada, la orden queda **Pagado** pero sin comprobante, y el sistema igual dice "Estado actualizado". Revisa en **Recibos de pago** que la orden tenga su comprobante (paso 3).
:::

Si el cliente pagó con Yape o transferencia, el pago igual se registra como efectivo en tu caja.

Para dar de baja una orden que ya no se cobrará, elige **Cancelado**.

---

## <i class="ti ti-receipt"></i> 3. Revisa lo cobrado

Haz clic en **Recibos de pago**. Ves todas las órdenes, de la más reciente a la más antigua:

<img class="only-light" src="img/sus-recibos.png" alt="Recibos de pago con las tarjetas Total cobrado, Pagos aprobados, Pagos rechazados y Pagos pendientes (1), el N° Orden (2), el Estado de la orden (3), la F. del pago (4) y la columna Comprobante con el número y Descargar PDF, o el botón Generar (5)">
<img class="only-dark" src="img/sus-recibos-dark.png" alt="Recibos de pago con las tarjetas Total cobrado, Pagos aprobados, Pagos rechazados y Pagos pendientes (1), el N° Orden (2), el Estado de la orden (3), la F. del pago (4) y la columna Comprobante con el número y Descargar PDF, o el botón Generar (5)">

1. **Tarjetas:** **Total cobrado** suma las órdenes pagadas. **Pagos aprobados**, **Pagos rechazados** y **Pagos pendientes** cuentan las órdenes de cada estado; las expiradas no entran en ninguna.
2. **N° Orden:** Con su **Fecha Emisión**, el **Cliente** y el **Plan de suscripción**.
3. **Estado de la orden:** **PENDIENTE**, **PAGADO**, **EXPIRADO**, **RECHAZADO** o **CANCELADO**.
4. **F. del pago:** El día en que marcaste el pago.
5. **Comprobante:** El número, por ejemplo `FF01-237`, y **Descargar PDF**. Si la orden no tiene comprobante, aparece **Generar**.

El comprobante también aparece en [Lista de boletas y facturas](/docs/app/ventas/lista-de-boletas-y-facturas) y el pago en tu caja.

:::danger Peligro
Usa **Generar** solo en órdenes **PAGADO** que quedaron sin comprobante. Hoy el botón también aparece en las órdenes pendientes y expiradas: si lo pulsas, emite la boleta o factura y registra un pago en tu caja aunque el cliente no haya pagado.
:::

---

## <i class="ti ti-help"></i> Preguntas frecuentes

**El cliente pagó por el link de pago, ¿la orden se marca sola?**
Revisa el pago en tu pasarela y, si llegó, cambia la orden a **Pagado** en **Pagos pendientes** para emitir su comprobante.

**¿Puedo emitir una nota de venta en lugar de boleta?**
No. Este menú siempre emite boleta o factura, según el documento del cliente.
