---
title: Enviar comprobante PDF por WhatsApp
description: Atajo para enviar un PDF en base64 (facturas, boletas, notas o reportes).
sidebar_position: 3
sidebar_label: POST /api/whatsapp-notify/pdf
---

# Enviar comprobante PDF por WhatsApp

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/whatsapp-notify/pdf</code></p>

Atajo especializado para enviar documentos PDF (facturas, boletas, notas de venta, reportes) en base64 de forma directa al cliente.

**Autenticación:** `WhatsAppBearerAuth` (`notify_wa_api_token`).

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `number` | string | Sí | Número de destino con código de país. |
| `file` | string | Sí | PDF codificado en base64. |
| `filename` | string | Sí | Nombre del archivo, ej. `F001-00000123.pdf`. |
| `message` | string | No | Texto que acompaña el PDF. |

```json
{
  "number": "51987654321",
  "file": "JVBERi0xLjQKJcTl8uXr...==",
  "filename": "F001-00000123.pdf",
  "message": "Estimado cliente, adjuntamos su comprobante electrónico."
}
```

## Respuestas

### 200 — PDF enviado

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

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `enviarPdf`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi::enviarPdf` |
| [JavaScript](/docs/api/system/sdk/javascript#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarPdf` |
| [TypeScript](/docs/api/system/sdk/typescript#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarPdf` |
| [Java](/docs/api/system/sdk/java#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarPdf` |
| [Python](/docs/api/system/sdk/python#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_pdf` |
| [C#](/docs/api/system/sdk/csharp#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.EnviarPdfAsync` |
| [Go](/docs/api/system/sdk/go#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyAPIService.EnviarPdf` |
| [Ruby](/docs/api/system/sdk/ruby#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviar_pdf` |
| [Kotlin](/docs/api/system/sdk/kotlin#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarPdf` |
| [Dart](/docs/api/system/sdk/dart#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyApi.enviarPdf` |
| [Swift](/docs/api/system/sdk/swift#notificaciones-whatsapp) | `SinDominioFijoCualquierHostWhatsAppNotifyAPI.enviarPdf` |
<!-- /sdk-clients -->
