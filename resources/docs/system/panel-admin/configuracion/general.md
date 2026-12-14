---
title: General
description: "Registro de clientes desde la web, centro de ayuda y documentación pública, publicidad para tus clientes y enlace de la app móvil."
sidebar_position: 1
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-adjustments-horizontal"></i> General

Para entrar, haz clic en **Configuración** en el menú lateral. A la izquierda verás el menú **Secciones**.

<img class="only-light" src="img/configuracion-menu.png" alt="Menú Secciones de Configuración con el buscador (1) y las categorías General, Apariencia, Integraciones, Pagos, Notificaciones y Soporte y legal (2)">
<img class="only-dark" src="img/configuracion-menu-dark.png" alt="Menú Secciones de Configuración con el buscador (1) y las categorías General, Apariencia, Integraciones, Pagos, Notificaciones y Soporte y legal (2)">

1. **Buscar configuración:** Escribe lo que buscas, por ejemplo `correo` o `whatsapp`, y el sistema te muestra en qué categoría está.
2. **Categorías:** Cada una tiene su página en este manual: **General** (esta página), [Apariencia](/docs/admin/panel-admin/configuracion/apariencia), [Integraciones](/docs/admin/panel-admin/configuracion/integraciones), [Pagos](/docs/admin/panel-admin/configuracion/pagos), [Notificaciones](/docs/admin/panel-admin/configuracion/notificaciones) y [Soporte y legal](/docs/admin/panel-admin/configuracion/soporte-y-legal).

Haz clic en **General**.

:::note Nota
En esta categoría los cambios se guardan solos al momento. La única excepción es la URL de la app móvil, que tiene su botón **Guardar**.
:::

---

## <i class="ti ti-user-plus"></i> 1. Otras configuraciones

Aquí decides si tus clientes pueden crear su cuenta solos desde una página web, sin que tú los registres.

<img class="only-light" src="img/configuracion-general-otras.png" alt="Tarjeta Otras configuraciones con Habilitar Registro de invitados (1), Validar RUC en el registro (2), URL de registro (3), Plan por defecto para nuevos registrados (4), Habilitar contraseña segura (5) y Habilitar descuento global en todos los clientes (6)">
<img class="only-dark" src="img/configuracion-general-otras-dark.png" alt="Tarjeta Otras configuraciones con Habilitar Registro de invitados (1), Validar RUC en el registro (2), URL de registro (3), Plan por defecto para nuevos registrados (4), Habilitar contraseña segura (5) y Habilitar descuento global en todos los clientes (6)">

1. **Habilitar Registro de invitados:** Activa una página pública donde cualquier persona puede crear su cuenta. Antes, configura el [correo](/docs/admin/panel-admin/configuracion/notificaciones): el sistema lo usa para enviar los datos de acceso.
2. **Validar RUC en el registro:** Si está activo, el RUC tiene que existir en SUNAT. Si lo desactivas, se puede registrar cualquier número.
3. **URL de registro:** La dirección de esa página; por ejemplo, `https://tudominio.com/register`. Pulsa el ícono de copiar para compartirla.
4. **Plan por defecto para nuevos registrados:** El [plan](/docs/admin/panel-admin/planes) que reciben las cuentas creadas desde esa página; por ejemplo, **Básico - S/59**.
5. **Habilitar contraseña segura:** Obliga a usar una contraseña difícil de adivinar al registrar un cliente.
6. **Habilitar descuento global en todos los clientes:** Activa la opción de descuento global en el sistema de todos tus clientes, actuales y nuevos, sin activarla una por una.

Las opciones 2, 3 y 4 solo aparecen con el **Registro de invitados** activo.

:::warning Advertencia
Con el **Registro de invitados** activo, cualquiera que tenga el enlace puede crear una cuenta. Deja activo **Validar RUC en el registro** para evitar cuentas con RUC falsos, y elige como plan por defecto uno de prueba o el más básico.
:::

:::tip Consejo
¿Quieres que tus clientes se registren solos? Sigue el [paso a paso](/docs/admin/panel-admin/paso-a-paso/registro-de-invitados): qué preparar antes, qué ve tu cliente al registrarse y qué hacer después en tu panel.
:::

---

## <i class="ti ti-help-circle"></i> 2. Centro de ayuda y documentación pública

<img class="only-light" src="img/configuracion-general-ayuda.png" alt="Tarjeta Centro de ayuda y Documentación pública con los switches Centro de ayuda (1) y Documentación pública (2) y las direcciones URL del manual admin (3) y URL del manual app (4)">
<img class="only-dark" src="img/configuracion-general-ayuda-dark.png" alt="Tarjeta Centro de ayuda y Documentación pública con los switches Centro de ayuda (1) y Documentación pública (2) y las direcciones URL del manual admin (3) y URL del manual app (4)">

1. **Centro de ayuda:** Agrega el [Centro de ayuda](/docs/admin/panel-admin/centro-de-ayuda) al menú lateral de tu panel.
2. **Documentación pública:** Publica este manual en una página web que se puede leer sin iniciar sesión y muestra el botón **Manual** en la barra superior. No cambia el centro de ayuda del panel.
3. **URL del manual admin:** La dirección del manual del panel; por ejemplo, `https://tudominio.com/docs/admin`.
4. **URL del manual app:** La dirección del manual para tus clientes; por ejemplo, `https://tudominio.com/docs/app`. Compártela con ellos.

### Sincronización de novedades

Con la **Documentación pública** activa, debajo aparece la tarjeta **Sincronización de Novedades de Documentación**. Sirve para agregar al manual los últimos cambios del sistema, en la sección **Línea de tiempo**.

<img class="only-light" src="img/configuracion-general-novedades.png" alt="Tarjeta Sincronización de Novedades de Documentación con el Método de redacción Reglas Fijas o Con IA (1), la última sincronización (2), el botón Sincronizar Novedades (3) y los próximos cambios detectados (4)">
<img class="only-dark" src="img/configuracion-general-novedades-dark.png" alt="Tarjeta Sincronización de Novedades de Documentación con el Método de redacción Reglas Fijas o Con IA (1), la última sincronización (2), el botón Sincronizar Novedades (3) y los próximos cambios detectados (4)">

1. **Método de redacción:** Cómo se escriben las novedades. **Reglas Fijas** arma el texto con reglas automáticas; **Con IA** lo redacta con inteligencia artificial. Para usar la IA, primero configura la [clave de OpenAI](/docs/admin/panel-admin/configuracion/integraciones).
2. **Última sincronización:** Cuándo se agregaron novedades por última vez.
3. **Sincronizar Novedades:** Agrega al manual los cambios pendientes.
4. **Próximos cambios detectados a incorporar:** Los cambios que se agregarán la próxima vez que sincronices.

---

## <i class="ti ti-speakerphone"></i> 3. Publicidad

Muestra un mensaje a tus clientes cuando entran a su sistema; por ejemplo, una promoción o un aviso de mantenimiento.

<img class="only-light" src="img/configuracion-general-publicidad.png" alt="Tarjeta Publicidad con Modal con imagen (1), Barra superior activada con su mensaje, enlace, colores y vista previa (2) y Notificación (3)">
<img class="only-dark" src="img/configuracion-general-publicidad-dark.png" alt="Tarjeta Publicidad con Modal con imagen (1), Barra superior activada con su mensaje, enlace, colores y vista previa (2) y Notificación (3)">

Hay 3 tipos. Activa el que quieras con su switch y completa sus datos:

1. **Modal con imagen:** Una imagen que ocupa la pantalla al entrar. Sube la **Imagen** (PNG, JPG, GIF o WEBP) y, si quieres, un **Enlace al hacer clic**. Tu cliente la cierra con la **×** o con la tecla Esc.
2. **Barra superior:** Una franja fija arriba de la pantalla. Escribe el **Mensaje** (por ejemplo, `Renueva tu plan anual y recibe 2 meses gratis`), un enlace opcional y los **Colores** de fondo y de texto. Debajo verás si el **Contraste** permite leer bien el texto. Desactiva **Permitir cerrar la barra** si quieres que no se pueda cerrar.
3. **Notificación:** Un aviso pequeño en una esquina, que no interrumpe. Escribe el título, el mensaje y un enlace opcional, y elige la **Posición en pantalla**, el **Ícono** y el **Tema**. Activa **Permanece en pantalla** para que no se cierre sola.

A la derecha de cada tipo verás una **Vista previa**. Pulsa **Probar en pantalla** para verlo tal como lo verán tus clientes.

:::tip Consejo
Puedes activar varios tipos a la vez, pero es mejor mostrar uno solo para no saturar la pantalla de tus clientes. Desactívalo cuando termine la promoción.
:::

---

## <i class="ti ti-device-mobile"></i> 4. URL de descarga de la app móvil

<img class="only-light" src="img/configuracion-general-apk.png" alt="Tarjeta URL de descarga de Aplicación móvil con el enlace del instalador (1) y el botón Guardar (2)">
<img class="only-dark" src="img/configuracion-general-apk-dark.png" alt="Tarjeta URL de descarga de Aplicación móvil con el enlace del instalador (1) y el botón Guardar (2)">

1. **URL:** El enlace de descarga del instalador de la app para Android (archivo `.apk`); por ejemplo, `https://tudominio.com/app/facturador.apk`.
2. **Guardar:** Guarda el enlace.

Tus clientes lo ven en su sistema, en la tarjeta **App Móvil**, con el enlace **Descárgala**.
