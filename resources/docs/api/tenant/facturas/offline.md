---
title: Enviar factura generada offline
description: Envía a SUNAT una factura emitida sin envío (modo offline).
sidebar_position: 9
sidebar_label: POST Offline
---

# Enviar factura generada offline

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/documents/send</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Usa el `external_id` de una factura creada [sin enviar](/docs/api/tenant/facturas/sin-enviar). El mismo endpoint se documenta también en [Enviar XML a SUNAT](/docs/api/tenant/facturas/enviar-xml).

## Cuerpo

`Content-Type: application/json`

```json
{
  "external_id": "2dded172-cd17-4078-9c88-10a9b1177f2d"
}
```

## Respuestas

### 200 — Enviado a SUNAT

```json
{
  "success": true,
  "data": {
    "number": "F001-15",
    "filename": "20415963255-01-F001-15",
    "external_id": "7d9feb66-16e9-47a9-86fd-ebccdb662678"
  },
  "links": {
    "cdr": "https://{subdominio}/downloads/document/cdr/{external_id}"
  },
  "response": {
    "code": "0",
    "description": "La Factura numero F001-15, ha sido aceptada",
    "notes": []
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `enviarComprobanteASunat`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#facturas) | `TenantDominioDelClienteComprobantesApi::enviarComprobanteASunat` |
| [JavaScript](/docs/api/tenant/sdk/javascript#facturas) | `TenantDominioDelClienteComprobantesApi.enviarComprobanteASunat` |
| [TypeScript](/docs/api/tenant/sdk/typescript#facturas) | `TenantDominioDelClienteComprobantesApi.enviarComprobanteASunat` |
| [Java](/docs/api/tenant/sdk/java#facturas) | `TenantDominioDelClienteComprobantesApi.enviarComprobanteASunat` |
| [Python](/docs/api/tenant/sdk/python#facturas) | `TenantDominioDelClienteComprobantesApi.enviar_comprobante_a_sunat` |
| [C#](/docs/api/tenant/sdk/csharp#facturas) | `TenantDominioDelClienteComprobantesApi.EnviarComprobanteASunatAsync` |
| [Go](/docs/api/tenant/sdk/go#facturas) | `TenantDominioDelClienteComprobantesAPIService.EnviarComprobanteASunat` |
| [Ruby](/docs/api/tenant/sdk/ruby#facturas) | `TenantDominioDelClienteComprobantesApi.enviar_comprobante_a_sunat` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#facturas) | `TenantDominioDelClienteComprobantesApi.enviarComprobanteASunat` |
| [Dart](/docs/api/tenant/sdk/dart#facturas) | `TenantDominioDelClienteComprobantesApi.enviarComprobanteASunat` |
| [Swift](/docs/api/tenant/sdk/swift#facturas) | `TenantDominioDelClienteComprobantesAPI.enviarComprobanteASunat` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/documents/send" data-example="enviar_a_sunat"></div>
