---
title: Pagos
description: "Conecta la pasarela con la que tus clientes pagan su suscripción con tarjeta y activa las tareas automáticas de cobro."
sidebar_position: 5
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-credit-card"></i> Pagos

Aquí configuras cómo te pagan tus clientes. Para entrar, haz clic en **Configuración** en el menú lateral y luego en **Pagos**.

---

## <i class="ti ti-building-bank"></i> 1. Pasarela de pago

Una **pasarela de pago** es el servicio que cobra con tarjeta por ti; por ejemplo, Culqi. Con ella, tus clientes pagan en línea:

- Desde el [link de pago](/docs/admin/panel-admin/pagos#5-link-de-pago) de sus órdenes.
- Al [registrarse solos](/docs/admin/panel-admin/paso-a-paso/registro-de-invitados) con un plan sin días de prueba.

<img class="only-light" src="img/configuracion-pagos-pasarela.png" alt="Tarjeta Pasarela de pago con el Método de pago Culqi (1), los campos Token Público (2) y Token Privado (3) y el botón Guardar (4)">
<img class="only-dark" src="img/configuracion-pagos-pasarela-dark.png" alt="Tarjeta Pasarela de pago con el Método de pago Culqi (1), los campos Token Público (2) y Token Privado (3) y el botón Guardar (4)">

1. **Método de pago:** Elige tu pasarela: **Culqi**, **Izipay** o **Mercado Pago**. Elige **Ninguno** para no cobrar en línea.
2. **Token Público:** La llave pública que te da Culqi.
3. **Token Privado:** La llave privada de Culqi. Pulsa el ojo para verla.
4. **Guardar:** Guarda la pasarela y sus datos.

Los campos cambian según la pasarela que elijas:

| Pasarela | Datos que pide |
|---|---|
| **Culqi** | **Token Público** y **Token Privado** |
| **Izipay** | **Usuario**, **Contraseña**, **Public Key** y **SHA256 Key** |
| **Mercado Pago** | **Public Key** y **Access Token** |

Encuentra estos datos en tu cuenta de la pasarela. En Culqi y Mercado Pago, el ícono **i** junto a cada campo tiene un enlace a su web.

:::note Nota
Solo puedes tener una pasarela activa a la vez. Si cambias de pasarela, la nueva reemplaza a la anterior en los links de pago y en el registro.
:::

:::tip Consejo
Las pasarelas dan dos juegos de credenciales: de **prueba** y de **producción**. Usa primero las de prueba y paga una orden con una tarjeta de prueba de tu pasarela. Cuando funcione, cámbialas por las de producción para cobrar de verdad.
:::

:::warning Advertencia
Con el **Token Privado**, el **Access Token** o la **SHA256 Key** se pueden hacer cobros a tu nombre. No los compartas, y si crees que alguien los vio, genera unos nuevos en tu pasarela y pégalos aquí.
:::

---

## <i class="ti ti-clock-play"></i> 2. Tareas automáticas

Con esta tarjeta, el sistema crea solo las órdenes de pago de tus clientes antes de que venza su servicio y, si quieres, les envía un aviso.

<img class="only-light" src="../img/pagos-tareas-automaticas.png" alt="Tarjeta Configuración de tareas automáticas con el CRON activo, 3 días antes del vencimiento, hora 09:00, notificaciones habilitadas y la plantilla de mensaje, numerados del 1 al 5">
<img class="only-dark" src="../img/pagos-tareas-automaticas-dark.png" alt="Tarjeta Configuración de tareas automáticas con el CRON activo, 3 días antes del vencimiento, hora 09:00, notificaciones habilitadas y la plantilla de mensaje, numerados del 1 al 5">

1. **Activar tareas automáticas CRON:** Enciende la creación automática de órdenes.
2. **Dias antes del vencimiento:** Cuántos días antes se crea la orden; por ejemplo, 3.
3. **Hora para generar la orden:** Desde qué hora del día; por ejemplo, 09:00.
4. **Habilitar notificaciones:** Envía un aviso al cliente cuando se crea su orden.
5. **Plantilla de mensaje:** El texto del aviso por WhatsApp.

Pulsa **Guardar Configuración** al terminar.

Encuentra cada opción explicada en detalle, las variables de la plantilla y cómo se crean las órdenes en [Pagos › Tareas automáticas](/docs/admin/panel-admin/pagos#tareas-automaticas).
