---
title: Correo para enviar comprobantes
description: "Usa tu propia cuenta de correo para que tus clientes reciban los comprobantes desde tu dirección: servidor SMTP, puerto, encriptación y prueba de envío."
sidebar_position: 4
last_update: 2026-11-17
version: Pro 9 (v9.5)
---

# <i class="ti ti-mail"></i> Correo para enviar comprobantes

El sistema ya envía tus comprobantes por correo con su propia cuenta: no necesitas configurar nada. Configura tu correo solo si quieres que tus clientes los reciban desde tu dirección; por ejemplo, `ventas@comercialandina.pe`.

:::info Antes de empezar
Pide a tu proveedor de correo los datos **SMTP** de tu cuenta: servidor, puerto y encriptación. Si usas Gmail, sigue primero [Configura Gmail](#1-si-usas-gmail-crea-una-contrasena-de-aplicacion): la contraseña normal de Gmail no funciona.
:::

---

## <i class="ti ti-brand-gmail"></i> 1. Si usas Gmail: crea una contraseña de aplicación

Gmail no deja que otros sistemas envíen correos con tu contraseña normal. Necesitas una **contraseña de aplicación**: una clave de 16 letras que Google crea solo para el facturador.

1. Entra a [myaccount.google.com](https://myaccount.google.com) con la cuenta de Gmail que usarás para enviar.
2. En **Seguridad**, activa la **Verificación en dos pasos** si todavía no la tienes. Sin ella, Google no te deja crear contraseñas de aplicación.
3. Entra a [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords). También la encuentras escribiendo "Contraseñas de aplicaciones" en el buscador de tu cuenta de Google.
4. Escribe un nombre para reconocerla; por ejemplo, `Facturador`, y pulsa **Crear**.
5. Google muestra una contraseña de 16 letras. Cópiala **sin espacios** y guárdala: Google no la vuelve a mostrar.

Luego, en el paso 2, escribe estos datos:

| Campo | Qué escribir |
| --- | --- |
| Dirección del host de correo | `smtp.gmail.com` |
| Puerto del host de correo | `465` (o `587`) |
| Encriptación de correo | **SSL** con `465` (o **TLS** con `587`) |
| Nombre de usuario de correo | Tu Gmail completo; por ejemplo, `comercialandina@gmail.com` |
| Contraseña del usuario de correo | La contraseña de aplicación de 16 letras |

:::note Nota
Si no aparece la opción **Contraseñas de aplicaciones**, revisa que la verificación en dos pasos esté activa. En un correo de empresa con Google Workspace (por ejemplo, `ventas@tuempresa.pe` en Gmail), puede que el administrador la tenga desactivada: pídele que la habilite.
:::

:::warning Advertencia
Si cambias la contraseña de tu cuenta de Google, Google borra tus contraseñas de aplicación y el envío deja de funcionar. Crea una nueva y escríbela otra vez en el facturador. Gmail gratuito también limita los envíos a unos 500 correos al día.
:::

---

## <i class="ti ti-server"></i> 2. Escribe los datos de tu correo

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Empresa**, elige **Configuración de correo**:

<img class="only-light" src="img/cfg-correo.png" alt="Pestaña Correo de Configuración avanzada con Dirección del host de correo smtp.gmail.com (1), Puerto 465 (2), Encriptación SSL (3), Nombre de usuario de correo (4), Contraseña (5), Hacer prueba (6) y Guardar configuración (7)">
<img class="only-dark" src="img/cfg-correo-dark.png" alt="Pestaña Correo de Configuración avanzada con Dirección del host de correo smtp.gmail.com (1), Puerto 465 (2), Encriptación SSL (3), Nombre de usuario de correo (4), Contraseña (5), Hacer prueba (6) y Guardar configuración (7)">

1. **Dirección del host de correo:** El servidor de salida; por ejemplo, `smtp.gmail.com`.
2. **Puerto del host de correo:** Por ejemplo, `465` con SSL o `587` con TLS.
3. **Encriptación de correo:** **SSL** o **TLS**, según tu proveedor.
4. **Nombre de usuario de correo:** Tu correo completo; por ejemplo, `ventas@comercialandina.pe`. Es la dirección desde la que llegan los comprobantes.
5. **Contraseña del usuario de correo:** La de tu cuenta o la contraseña de aplicación.
6. **Hacer prueba:** Envía un correo de prueba con lo que escribiste, aunque no lo hayas guardado. Llega al correo de tu usuario con el asunto "Prueba de configuración SMTP". El sistema confirma "Correo de prueba enviado a…".
7. **Guardar configuración:** El sistema confirma "Configuración actualizada".

:::warning Advertencia
Llena los cinco campos y elige **SSL** o **TLS**. Con **Ninguna**, o con algún campo vacío, la prueba puede salir bien, pero los comprobantes se siguen enviando con el correo del sistema.
:::

---

## <i class="ti ti-send"></i> 3. Envía tus comprobantes

Desde ahora, cuando envías un comprobante por correo, tu cliente lo recibe desde tu dirección. Para enviarlo solo al emitir en el punto de venta y en Nuevo Comprobante, activa **Enviar PDF automático al correo del cliente** en la pestaña **POS** de [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Cómo vuelvo al correo del sistema?**
Borra el **Nombre de usuario de correo** y la **Dirección del host de correo**, y pulsa **Guardar configuración**. Aparece el aviso "Está utilizando la configuración de correo predeterminada del sistema".

**La prueba dice "Error al enviar el correo de prueba".**
Revisa el servidor, el puerto y la encriptación con tu proveedor de correo. En Gmail, usa una [contraseña de aplicación](#1-si-usas-gmail-crea-una-contrasena-de-aplicacion), no la contraseña normal, y revisa que el puerto vaya con su encriptación: `465` con **SSL** o `587` con **TLS**.
