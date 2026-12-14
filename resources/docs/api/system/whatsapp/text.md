---
title: Enviar mensaje de texto por WhatsApp
description: Envía texto plano a un número usando la instancia WhatsApp del panel central.
sidebar_position: 1
sidebar_label: POST /api/whatsapp-notify/text
---

# Enviar mensaje de texto por WhatsApp

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/whatsapp-notify/text</code></p>

Envía un mensaje de texto plano a cualquier número de WhatsApp utilizando la instancia configurada en el panel central de administración.

**Autenticación:** `WhatsAppBearerAuth` (`notify_wa_api_token`).

:::warning Token de WhatsApp

No uses el token de [`POST /api/login`](../autenticacion/login). Configura `notify_wa_api_token` en el superadministrador.

:::

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `number` | string | Sí | Número de destino con código de país (ej. `51` para Perú). |
| `message` | string | Sí | Contenido del mensaje. |

```json
{
  "number": "51987654321",
  "message": "Hola, su comprobante de pago electrónico ha sido generado exitosamente."
}
```

## Respuestas

### 200 — Mensaje enviado

```json
{
  "success": true,
  "data": {}
}
```

### 401 — Token inválido o ausente

```json
{
  "success": false,
  "message": "Token inválido o ausente."
}
```

### 502 — Error del proveedor

```json
{
  "success": false,
  "message": "El proveedor no confirmó el envío."
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `enviarTexto`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi::enviarTexto` |
| [JavaScript](/docs/api/system/sdk/javascript#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarTexto` |
| [TypeScript](/docs/api/system/sdk/typescript#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarTexto` |
| [Java](/docs/api/system/sdk/java#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarTexto` |
| [Python](/docs/api/system/sdk/python#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_texto` |
| [C#](/docs/api/system/sdk/csharp#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.EnviarTextoAsync` |
| [Go](/docs/api/system/sdk/go#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyAPIService.EnviarTexto` |
| [Ruby](/docs/api/system/sdk/ruby#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_texto` |
| [Kotlin](/docs/api/system/sdk/kotlin#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarTexto` |
| [Dart](/docs/api/system/sdk/dart#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarTexto` |
| [Swift](/docs/api/system/sdk/swift#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyAPI.enviarTexto` |
<!-- /sdk-clients -->
