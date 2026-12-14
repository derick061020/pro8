---
title: Pagos
description: "Controla lo que te deben tus clientes: órdenes de pago automáticas y manuales, avisos por correo y WhatsApp, y link de pago."
sidebar_position: 4
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-credit-card"></i> Pagos

En **Pagos** llevas el control de lo que te deben tus clientes. Cada cobro es una **orden de pago** con su monto, su fecha de vencimiento y su estado. Desde aquí también avisas al cliente por correo o WhatsApp y le compartes un link para que pague en línea.

Para entrar, haz clic en **Pagos** en el menú lateral.

<img class="only-light" src="img/pagos-vista-general.png" alt="Pantalla Administración de pagos con las tarjetas de totales, el listado de órdenes y el botón Nueva Orden resaltado">
<img class="only-dark" src="img/pagos-vista-general-dark.png" alt="Pantalla Administración de pagos con las tarjetas de totales, el listado de órdenes y el botón Nueva Orden resaltado">

### Órdenes automáticas y manuales

Hay dos tipos de órdenes. En el listado se distinguen por la etiqueta debajo del número:

| | **Sistema** (automática) | **Manual** |
| :--- | :--- | :--- |
| ¿Quién la crea? | El sistema, cada mes, antes de que venza el servicio del cliente. | Tú, con el botón **Nueva Orden**. |
| ¿Para qué sirve? | Cobrar la mensualidad del plan. | Cobros puntuales: una capacitación, una implementación, una cotización. |
| ¿Bloquea al cliente si no paga? | **Sí**, al día siguiente del vencimiento. | No. |

---

## <i class="ti ti-settings"></i> 1. Configura los cobros automáticos

Haz esto una sola vez. Si no activas las tareas automáticas, al entrar a **Pagos** verás un aviso que te lo recuerda.

### Tareas automáticas

Entra a **Configuración**, pestaña **Pagos**, tarjeta **Configuración de tareas automáticas**.

<img class="only-light" src="img/pagos-tareas-automaticas.png" alt="Tarjeta Configuración de tareas automáticas con el CRON activo, 3 días antes del vencimiento, hora 09:00, notificaciones habilitadas y la plantilla de mensaje, numerados del 1 al 5">
<img class="only-dark" src="img/pagos-tareas-automaticas-dark.png" alt="Tarjeta Configuración de tareas automáticas con el CRON activo, 3 días antes del vencimiento, hora 09:00, notificaciones habilitadas y la plantilla de mensaje, numerados del 1 al 5">

1. **Activar tareas automáticas CRON:** Enciende la creación automática de órdenes. El CRON es una tarea programada del servidor que ejecuta el sistema cada hora.
2. **Dias antes del vencimiento:** Cuántos días antes de que venza el servicio se crea la orden. Por defecto, 3.
3. **Hora para generar la orden:** Desde qué hora del día se crea. Por defecto, 09:00.
4. **Habilitar notificaciones:** Si lo activas, el cliente recibe un aviso apenas se crea su orden.
5. **Plantilla de mensaje:** El texto del aviso por WhatsApp. Haz clic en una variable para insertarla:
   - `{{nombre}}`: razón social del cliente.
   - `{{plan}}`: nombre de su plan.
   - `{{precios}}`: monto de la orden.
   - `{{fecha_vencimiento}}`: fecha de vencimiento de la orden.

Pulsa **Guardar Configuración** al terminar.

:::note Nota
Para que el CRON funcione, el servidor debe tener programada la tarea del sistema. Si las órdenes no se crean solas, consulta a quien instaló tu servidor.
:::

:::note Nota
La plantilla solo se usa en WhatsApp. El correo tiene un formato fijo con los datos de la orden.
:::

### Correo y WhatsApp

Para enviar avisos necesitas al menos uno de estos dos servicios:

- **Correo:** configúralo en [Configuración › Configuración de Correo (SMTP)](/docs/admin/panel-admin/configuracion/notificaciones#1-correo).
- **WhatsApp:** conecta un número escaneando un código QR en [Configuración › Número de WhatsApp](/docs/admin/panel-admin/configuracion/notificaciones#3-numero-de-whatsapp).

### Datos de cada cliente

Cada cliente necesita sus datos de contacto y la fecha en que vence su servicio. Para revisarlos, filtra el listado por el cliente (ver [Filtros](#filtros)) y pulsa el ícono de lápiz de su ficha.

<img class="only-light" src="img/pagos-editar-cliente.png" alt="Modal Actualizar Información de Contacto y del Servicio de Comercial Andina S.A.C. con los campos numerados del 1 al 8">
<img class="only-dark" src="img/pagos-editar-cliente-dark.png" alt="Modal Actualizar Información de Contacto y del Servicio de Comercial Andina S.A.C. con los campos numerados del 1 al 8">

1. **Nombre:** La persona de contacto; por ejemplo, Rosa Quispe Mamani.
2. **Correo:** Adonde llegan los avisos por correo.
3. **Whatsapp:** Número de 9 dígitos, sin el `+51` (el sistema lo agrega solo); por ejemplo, `987654321`.
4. **Plan:** El plan del cliente.
5. **Fecha de activación:** Desde cuándo tiene el servicio.
6. **Precio:** Lo que le cobras cada periodo. Es el monto de sus órdenes automáticas; por ejemplo, S/ 59.00.
7. **Periodos:** Cada cuánto le cobras; por ejemplo, **Mensual**.
8. **Fecha de finalización:** Cuándo vence su servicio. Es la fecha de vencimiento de su próxima orden automática.

:::warning Advertencia
Si un cliente no tiene **Fecha de finalización**, el sistema no le crea órdenes automáticas.
:::

Estos datos solo se usan para los cobros: no cambian la cuenta del cliente en su sistema de facturación.

### Cómo se crean las órdenes automáticas

Con el ejemplo de la imagen (**3** días antes, a las **09:00**) y un cliente cuyo servicio vence el **1 de noviembre**:

1. El **29 de octubre** desde las 09:00, el sistema crea la orden por el **Precio** del cliente y con vencimiento el 1 de noviembre.
2. Si activaste **Habilitar notificaciones**, le envía el aviso en ese momento.
3. Si la orden sigue pendiente el **2 de noviembre** a la medianoche, pasa a **Vencido** y el sistema **bloquea la cuenta del cliente**.

El sistema crea como máximo una orden por cliente al mes, y no crea órdenes para clientes que ya están bloqueados.

---

## <i class="ti ti-list"></i> 2. Revisa tus órdenes

### Resumen

Arriba verás el total en soles de las órdenes en cada estado:

<img class="only-light" src="img/pagos-resumen.png" alt="Tarjetas de resumen de Pagos con los totales en soles de órdenes Pendiente, Pagado, Vencido y Anulado">
<img class="only-dark" src="img/pagos-resumen-dark.png" alt="Tarjetas de resumen de Pagos con los totales en soles de órdenes Pendiente, Pagado, Vencido y Anulado">

- **Pendiente:** aún no vence y no está pagada.
- **Pagado:** marcada como pagada, por ti o por el cliente con el link de pago.
- **Vencido:** pasó su fecha sin pago.
- **Anulado:** la cancelaste.

### Listado de órdenes

<img class="only-light" src="img/pagos-listado.png" alt="Tabla de órdenes de pago con seis órdenes de ejemplo en los cuatro estados y las columnas numeradas del 1 al 8, desde ID de orden hasta Acciones">
<img class="only-dark" src="img/pagos-listado-dark.png" alt="Tabla de órdenes de pago con seis órdenes de ejemplo en los cuatro estados y las columnas numeradas del 1 al 8, desde ID de orden hasta Acciones">

1. **ID de orden:** Número de la orden y quién la creó: **Sistema** o **Manual**.
2. **Cliente:** Razón social y concepto de la orden.
3. **Monto:** Puedes corregirlo ahí mismo mientras la orden esté **Pendiente** o **Vencido**.
4. **Fecha de vencimiento:** También se puede cambiar ahí mismo. Lee la advertencia de abajo antes de hacerlo.
5. **Estado:** En las órdenes pagadas, debajo aparece la fecha de pago.
6. **Notificaciones:** Cuántos avisos se enviaron y hace cuánto fue el último. **Sin notificar** si todavía no se envió ninguno.
7. **Link de pago:** Copia el enlace para que el cliente pague en línea (ver [Link de pago](#5-link-de-pago)).
8. **Acciones:** Menú **⋮** con **Notificar**, **Pagar** y **Anular** (ver [Acciones](#3-gestiona-cada-orden)).

:::warning Advertencia
Cambiar la **Fecha de vencimiento** en la tabla también bloquea o desbloquea al cliente:

- **Si la adelantas** (por ejemplo, del 5 al 3 de noviembre): la orden pasa a **Vencido** y la cuenta del cliente **se bloquea en ese momento**, aunque la nueva fecha todavía no haya llegado.
- **Si la atrasas** (por ejemplo, del 5 al 10 de noviembre): la orden vuelve a **Pendiente** y la cuenta del cliente se desbloquea.

Úsalo para dar unos días más de plazo, no para corregir errores de tipeo.
:::

### Filtros

Pulsa **Mostrar filtros**, elige y luego pulsa **Aplicar filtros**:

- **Buscar cliente:** escribe parte de la razón social.
- **Estado:** Pendiente, Pagado, Vencido o Anulado.
- **Fecha de inicio** y **Fecha de fin:** rango de fechas de vencimiento.

**Limpiar filtros** vuelve a mostrar todas las órdenes.

Al buscar un cliente, encima del listado aparece su ficha:

<img class="only-light" src="img/pagos-ficha-cliente.png" alt="Ficha de Comercial Andina S.A.C. al filtrar por cliente, con sus datos de contacto, totales por estado y datos del plan, y los botones Editar cliente (1) y Nueva orden (2)">
<img class="only-dark" src="img/pagos-ficha-cliente-dark.png" alt="Ficha de Comercial Andina S.A.C. al filtrar por cliente, con sus datos de contacto, totales por estado y datos del plan, y los botones Editar cliente (1) y Nueva orden (2)">

La ficha muestra el contacto del cliente, sus totales por estado, su plan, precio y periodo, si el servicio está **Activo** y cuándo vence.

1. **Editar cliente:** Abre sus datos de contacto y de servicio (ver [Datos de cada cliente](#datos-de-cada-cliente)).
2. **Nueva orden:** Crea una orden manual para este cliente.

---

## <i class="ti ti-receipt"></i> 3. Gestiona cada orden

Pulsa **⋮** en la columna **Acciones**. Las órdenes **Pagado** y **Anulado** ya no tienen acciones.

- **Notificar:** Envía el aviso de la orden por correo y WhatsApp, según los servicios que tengas configurados. Suma uno en **Notificaciones**.
- **Pagar:** Marca la orden como **Pagado** con la fecha de hoy. Además, la **Fecha de finalización** del cliente avanza un periodo; por ejemplo, del 1 de noviembre al 1 de diciembre.
- **Anular:** Cancela la orden.

:::note Nota
Si la cuenta del cliente estaba bloqueada por falta de pago, **Pagar** la desbloquea sola, siempre que no le quede otra orden vencida.
:::

:::danger Peligro
**Pagar** y **Anular** se aplican al instante, sin pedir confirmación, y no se pueden deshacer. Si te equivocas al anular, crea una orden nueva.
:::

---

## <i class="ti ti-plus"></i> 4. Crea una orden manual

Haz clic en **Nueva Orden** (arriba a la derecha).

<img class="only-light" src="img/pagos-nueva-orden.png" alt="Modal Crear Orden de Pago Manual para Comercial Andina S.A.C. con los campos numerados del 1 al 4 y los botones Crear orden (5) y Crear y notificar Orden (6)">
<img class="only-dark" src="img/pagos-nueva-orden-dark.png" alt="Modal Crear Orden de Pago Manual para Comercial Andina S.A.C. con los campos numerados del 1 al 4 y los botones Crear orden (5) y Crear y notificar Orden (6)">

1. **Empresa:** El cliente al que le cobras.
2. **Fecha de vencimiento:** Hasta cuándo tiene para pagar.
3. **Monto:** En soles; por ejemplo, `120.00`.
4. **Concepto:** Qué le cobras; por ejemplo, "Capacitación de usuarios".
5. **Crear orden:** La crea sin avisar al cliente.
6. **Crear y notificar Orden:** La crea y le envía el aviso en ese momento.

:::note Nota
Un cliente solo puede tener una orden **Pendiente** a la vez. Si ya tiene una, págala o anúlala antes de crear otra.
:::

Las órdenes manuales no bloquean al cliente ni pasan a **Vencido** solas: tú decides qué hacer si no paga.

---

## <i class="ti ti-link"></i> 5. Link de pago

Toda orden que no esté pagada tiene un link de pago. Al abrirlo, el cliente ve el detalle de la orden y puede pagarla en línea con la pasarela que configuraste en [Configuración › Pasarela de Pago](/docs/admin/panel-admin/configuracion/pagos#1-pasarela-de-pago) (Culqi, Izipay o Mercado Pago). Si el pago se aprueba, la orden pasa a **Pagado** sola y, si la cuenta estaba bloqueada y no le quedan otras órdenes vencidas, se desbloquea.

Para compartirlo, pulsa el ícono de enlace en la columna **Link de pago** y pégalo en tu mensaje.

:::warning Advertencia
Cuando el cliente paga con el link, su **Fecha de finalización** no avanza, a diferencia de cuando usas **Pagar**. Después de cada pago en línea, actualízala en sus [datos](#datos-de-cada-cliente); si no, su próxima orden automática no se creará en la fecha correcta.
:::

---

## <i class="ti ti-alert-circle"></i> Si los avisos no llegan

Al pulsar **Notificar** el sistema te dice qué falta. Los mensajes más comunes son:

- **"Tiene que configurar al menos un servicio (WhatsApp o Email)…"**: configura el correo o el WhatsApp (ver [Correo y WhatsApp](#correo-y-whatsapp)).
- **"El cliente no tiene un número de WhatsApp configurado."**: si tienes WhatsApp conectado, cada cliente necesita su número. Agrégalo en [Datos de cada cliente](#datos-de-cada-cliente), aunque tenga correo.
- **"El cliente no tiene un correo de contacto configurado."**: agrega su correo en los mismos datos.
- **"…está desconectado. Reconéctalo en Configuración → WhatsApp."**: vuelve a escanear el código QR del número de WhatsApp.

Si el aviso por correo no llega, revisa también la carpeta de spam del cliente.
