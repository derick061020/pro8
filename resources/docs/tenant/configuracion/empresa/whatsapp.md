---
title: WhatsApp
description: "Conecta tu WhatsApp para enviar boletas y facturas en PDF a tus clientes y activa el bot para que tu equipo emita y consulte comprobantes desde el chat."
sidebar_position: 6
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-brand-whatsapp"></i> WhatsApp

Con WhatsApp haces dos cosas:

- **Envío de comprobantes:** Mandas el PDF de una boleta o factura al celular de tu cliente.
- **Bot conversacional:** Tu equipo emite boletas y facturas, busca clientes y productos o consulta comprobantes escribiéndole al bot.

:::info Antes de empezar
- Ten a la mano el celular con el WhatsApp que vas a conectar: vas a escanear un código QR.
- Tu plan incluye una cantidad de mensajes por ciclo. La ves al activar el envío.
:::

---

## <i class="ti ti-send"></i> 1. Conecta el envío de comprobantes

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Empresa**, elige **WhatsApp**. En la pestaña **Envío de comprobantes**:

<img class="only-light" src="img/cfg-wa-envio.png" alt="Pestaña Envío de comprobantes con Habilitar QR Api en Sí (1), los Mensajes de WhatsApp del ciclo actual (2), el Formato del PDF enviado (3), Usar el mismo número del bot (4), el Nombre de la instancia (5) y Conectar (6)">
<img class="only-dark" src="img/cfg-wa-envio-dark.png" alt="Pestaña Envío de comprobantes con Habilitar QR Api en Sí (1), los Mensajes de WhatsApp del ciclo actual (2), el Formato del PDF enviado (3), Usar el mismo número del bot (4), el Nombre de la instancia (5) y Conectar (6)">

1. **Habilitar QR Api:** Ponlo en **Sí**. Se guarda al momento.
2. **Mensajes de WhatsApp — ciclo actual:** Cuántos mensajes enviaste y cuántos incluye tu plan; por ejemplo, **0 / 200**.
3. **Formato del PDF enviado:** **Ticket** o **A4**. Todos los comprobantes se envían en este formato.
4. **Usar el mismo número del bot:** Actívalo si el bot ya tiene un WhatsApp conectado y quieres enviar desde ese número.
5. **Nombre de la instancia:** Un nombre para esta conexión, de 3 a 40 letras, números, guiones o guion bajo; por ejemplo, `andina-comprobantes`.
6. **Conectar:** Muestra un código QR. En tu celular, abre WhatsApp, entra a **Configuración › Dispositivos vinculados › Vincular un dispositivo** y escanéalo.

Si tu WhatsApp ya está conectado en Waya, en un panel de QR Api o en ChatBuho, usa los botones de abajo para vincularlo con su URL y token.

### Envía un comprobante

Después de emitir una boleta o factura, en la ventana del comprobante escribe el celular del cliente junto a **+51** y pulsa **Enviar**. También lo haces desde las opciones del comprobante en la [lista de comprobantes](/docs/app/ventas/lista-de-boletas-y-facturas).

---

## <i class="ti ti-robot"></i> 2. Activa el bot

Abre la pestaña **Bot conversacional**:

<img class="only-light" src="img/cfg-wa-bot.png" alt="Pestaña Bot conversacional con Bot activo (1), Usar el mismo número de QR Api (2), el Nombre de la instancia (3), Conectar (4) y el enlace para vincular un canal de ChatBuho (5)">
<img class="only-dark" src="img/cfg-wa-bot-dark.png" alt="Pestaña Bot conversacional con Bot activo (1), Usar el mismo número de QR Api (2), el Nombre de la instancia (3), Conectar (4) y el enlace para vincular un canal de ChatBuho (5)">

1. **Bot activo:** En **Sí**, el bot responde los mensajes. En **No**, deja de responder pero el WhatsApp sigue conectado.
2. **Usar el mismo número de QR Api:** Actívalo para usar el WhatsApp del envío de comprobantes. Déjalo apagado para conectar otro número.
3. **Nombre de la instancia:** Por ejemplo, `andina-bot`.
4. **Conectar:** Escanea el QR igual que en el paso 1. Cuando conecta, el sistema dice "WhatsApp conectado correctamente".
5. **¿Ya tienes un canal conectado en ChatBuho?:** Vincula un número que ya usas en ChatBuho, con su número y el token de la instancia.

Con el bot conectado tienes **Comprobar estado**, **Reiniciar conexión**, **Renovar instancia** y **Conectar nuevo número**. Si el celular se desconecta, pulsa **Reconectar instancia**.

### Autoriza a tu equipo

El bot solo atiende a los usuarios autorizados. En [Usuarios](/docs/app/configuracion/usuarios-y-permisos), edita cada usuario y, en la pestaña **Datos personales**, escribe su **N° Celular personal** y activa **Bot de WhatsApp**. El bot reconoce al usuario por su celular.

---

## <i class="ti ti-terminal-2"></i> 3. Usa el bot

Tu usuario le escribe al número del bot. Puede pedirle que busque un producto o un cliente, que emita una boleta o factura, que le muestre sus últimos comprobantes o que le reenvíe un PDF. La conversación se cierra sola tras 30 minutos sin mensajes.

En la pestaña **Comandos del bot** cambias las palabras para controlar la conversación:

| Comando | Por defecto | Qué hace |
|---|---|---|
| **Iniciar / retomar** | `/bot` | Empieza o retoma la conversación. |
| **Pausar** | `/p` | Pausa el bot. |
| **Cerrar sesión** | `/fin` | Termina la conversación. |

Cada comando va sin espacios, hasta 20 caracteres, y los tres deben ser distintos. Pulsa **Guardar**: el sistema confirma "Comandos actualizados.".

:::note Nota
El bot solo emite boletas y facturas, y solo con productos, no con servicios. Las notas de venta y cotizaciones se hacen en el sistema.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**El bot no responde.**
Revisa que **Bot activo** esté en **Sí**, que el bot esté conectado (**Comprobar estado**) y que el usuario tenga su **N° Celular personal** y **Bot de WhatsApp** activo. Si todo está bien, pídele a tu proveedor del sistema que revise la configuración del bot en su panel.

**¿Puedo enviar comprobantes a celulares de otro país?**
No. El envío usa siempre el prefijo **+51** de Perú.
