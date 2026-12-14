---
title: Enviar archivo multimedia por WhatsApp
description: Envía imagen, audio, video o documento por URL pública o base64.
sidebar_position: 2
sidebar_label: POST /api/whatsapp-notify/media
---

# Enviar archivo multimedia por WhatsApp

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/whatsapp-notify/media</code></p>

Envía imágenes, audios, videos o documentos mediante una URL pública accesible o una cadena codificada en base64.

**Autenticación:** `WhatsAppBearerAuth` (`notify_wa_api_token`).

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `number` | string | Sí | Número de destino con código de país. |
| `media` | string | Sí | URL pública del archivo o string en base64. |
| `media_type` | string | Sí | `image`, `video`, `audio` o `document`. |
| `mimetype` | string | No | MIME type, ej. `image/png`. |
| `filename` | string | No | Nombre del archivo. |
| `caption` | string | No | Leyenda del mensaje. |

```json
{
  "number": "51987654321",
  "media": "https://pro.uio.la/storage/uploads/logo.png",
  "media_type": "image",
  "mimetype": "image/png",
  "filename": "comprobante.png",
  "caption": "Adjuntamos su factura electrónica."
}
```

## Respuestas

### 200 — Archivo enviado

```json
{
  "success": true,
  "data": {}
}
```

### 401 — Token ausente o incorrecto

```json
{
  "success": false,
  "message": "Token inválido o ausente."
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `enviarArchivoMultimedia`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi::enviarArchivoMultimedia` |
| [JavaScript](/docs/api/system/sdk/javascript#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarArchivoMultimedia` |
| [TypeScript](/docs/api/system/sdk/typescript#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarArchivoMultimedia` |
| [Java](/docs/api/system/sdk/java#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarArchivoMultimedia` |
| [Python](/docs/api/system/sdk/python#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_archivo_multimedia` |
| [C#](/docs/api/system/sdk/csharp#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.EnviarArchivoMultimediaAsync` |
| [Go](/docs/api/system/sdk/go#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyAPIService.EnviarArchivoMultimedia` |
| [Ruby](/docs/api/system/sdk/ruby#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_archivo_multimedia` |
| [Kotlin](/docs/api/system/sdk/kotlin#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarArchivoMultimedia` |
| [Dart](/docs/api/system/sdk/dart#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarArchivoMultimedia` |
| [Swift](/docs/api/system/sdk/swift#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyAPI.enviarArchivoMultimedia` |
<!-- /sdk-clients -->
