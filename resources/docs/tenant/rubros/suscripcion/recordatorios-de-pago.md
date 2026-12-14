---
title: Recordatorios de pago
description: "Escribe el mensaje de cobro, envíalo a mano a las órdenes pendientes y programa recordatorios automáticos antes o después del vencimiento."
sidebar_position: 5
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-bell"></i> Recordatorios de pago

Avisa a tus suscriptores que tienen un pago pendiente: a mano, cuando quieras, o de forma automática unos días antes o después del vencimiento.

:::info Antes de empezar
- Configura el [Correo](/docs/app/configuracion/empresa/correo) de tu empresa.
- Revisa que tus clientes tengan **correo** en [Clientes](/docs/app/clientes/clientes). Si no tienen, el aviso no se envía, aunque el contador de **Notificaciones** igual sube.
:::

---

## <i class="ti ti-mail"></i> 1. Escribe el mensaje

El mismo mensaje sirve para los avisos manuales y los automáticos. Viene vacío: escríbelo antes de enviar cualquier aviso.

Haz clic en **Suscripción** en el menú lateral y luego en **Pagos pendientes**. Marca la casilla de una orden y pulsa **Link manual**:

<img class="only-light" src="img/sus-link-manual.png" alt="Ventana Recordatorio manual de pago con la Plantilla de mensaje (1), las variables para insertar (2), Guardar mensaje (3) y Enviar links (4)">
<img class="only-dark" src="img/sus-link-manual-dark.png" alt="Ventana Recordatorio manual de pago con la Plantilla de mensaje (1), las variables para insertar (2), Guardar mensaje (3) y Enviar links (4)">

1. **Plantilla de mensaje:** El texto del correo; por ejemplo, `Hola {{ cliente }}, tu orden {{ order_id }} del plan {{ plan_nombre }} por S/ {{ order_total }} está pendiente. Págala aquí: {{ order_payment_url }}`.
2. **Variables:** Haz clic en una para insertarla. Al enviar se reemplazan por los datos de cada orden:

   | Variable | Se reemplaza por |
   |---|---|
   | `{{ cliente }}` | El nombre del cliente. |
   | `{{ plan_nombre }}` | El nombre del plan. |
   | `{{ order_id }}` | El número de la orden, por ejemplo `SO-0003`. |
   | `{{ order_total }}` | El monto de la orden. |
   | `{{ order_payment_url }}` | El link de pago de la orden. |

3. **Guardar mensaje:** Guarda la plantilla. El sistema confirma "Mensaje guardado correctamente" y cierra la ventana.
4. **Enviar links:** Envía el mensaje guardado por correo a las órdenes que marcaste. El correo llega con el asunto "Recordatorio de pago pendiente - Orden #SO-0003".

:::warning Advertencia
**Enviar links** usa el mensaje **guardado**, no lo que estás escribiendo. Si cambias el texto, pulsa **Guardar mensaje**, vuelve a abrir **Link manual** y recién entonces pulsa **Enviar links**.
:::

---

## <i class="ti ti-clock-cog"></i> 2. Programa los recordatorios automáticos

Haz clic en **Recordatorios de pago**:

<img class="only-light" src="img/sus-recordatorios.png" alt="Recordatorios de Pago con Días de anticipación para crear la orden (1) y su Guardar (2), las reglas de notificación con Canal, Días, Momento de envío y Hora (3), Añadir regla (4) y Guardar configuración (5)">
<img class="only-dark" src="img/sus-recordatorios-dark.png" alt="Recordatorios de Pago con Días de anticipación para crear la orden (1) y su Guardar (2), las reglas de notificación con Canal, Días, Momento de envío y Hora (3), Añadir regla (4) y Guardar configuración (5)">

1. **Días de anticipación para crear la orden:** Cuántos días antes del vencimiento se crea la siguiente orden de cobro; por ejemplo, `3`. Por defecto es 1.
2. **Guardar:** El sistema confirma "Configuración guardada exitosamente".
3. **Reglas:** Cada regla envía un aviso a las órdenes pendientes, rechazadas o expiradas:
   - **Canal:** **Correo**.
   - **Días** y **Momento de envío:** **Días antes de vencer**, **El mismo día del vencimiento** o **Días después de vencer**; por ejemplo, `3` días antes.
   - **Hora:** A qué hora sale el aviso; por ejemplo, `09:00 AM`.
4. **Añadir regla:** Agrega otra regla. Con el tacho la borras al momento, sin confirmación.
5. **Guardar configuración:** Guarda las reglas. No aparece ningún mensaje: recarga la página para comprobar que quedaron.

Un ejemplo que funciona bien: un aviso 3 días antes a las 09:00, otro el mismo día a las 09:00 y otro 2 días después a las 10:00.

:::warning Advertencia
No uses el canal **WhatsApp**: hoy no tiene dónde configurarse y, si falla, deja sin aviso a las demás órdenes de esa hora.
:::

---

## <i class="ti ti-help"></i> Preguntas frecuentes

**Finalicé una suscripción y al cliente le siguen llegando avisos.**
Los avisos salen por las órdenes pendientes que quedaron. Cámbialas a **Cancelado** en [Cobra las órdenes](/docs/app/rubros/suscripcion/cobra-las-ordenes).

**Pulsé Enviar links y no pasó nada.**
Revisa que el [Correo](/docs/app/configuracion/empresa/correo) de tu empresa esté configurado y que el cliente tenga correo.
