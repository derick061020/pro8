---
title: Registrar anulación de factura
description: Comunicación de baja de factura o nota.
sidebar_position: 1
sidebar_label: POST /api/voided
---

# Registrar anulación de factura

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/voided</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "fecha_de_emision_de_documentos": "2018-10-09",
  "documentos": [
    {
      "external_id": "9d44af0f-9979-4c61-9e5e-291567184995",
      "motivo_anulacion": "Se duplico documento"
    }
  ]
}
```

## Respuestas

### 200 — Anulación registrada

```json
{
  "success": true,
  "data": {
    "external_id": "bcaeff82-578d-4c0b-bd2a-76a962da39a9",
    "ticket": "1730921062042"
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `comunicacionDeBajaAnulacion`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi::comunicacionDeBajaAnulacion` |
| [JavaScript](/docs/api/tenant/sdk/javascript#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.comunicacionDeBajaAnulacion` |
| [TypeScript](/docs/api/tenant/sdk/typescript#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.comunicacionDeBajaAnulacion` |
| [Java](/docs/api/tenant/sdk/java#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.comunicacionDeBajaAnulacion` |
| [Python](/docs/api/tenant/sdk/python#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.comunicacion_de_baja_anulacion` |
| [C#](/docs/api/tenant/sdk/csharp#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.ComunicacionDeBajaAnulacionAsync` |
| [Go](/docs/api/tenant/sdk/go#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesAPIService.ComunicacionDeBajaAnulacion` |
| [Ruby](/docs/api/tenant/sdk/ruby#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.comunicacion_de_baja_anulacion` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.comunicacionDeBajaAnulacion` |
| [Dart](/docs/api/tenant/sdk/dart#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.comunicacionDeBajaAnulacion` |
| [Swift](/docs/api/tenant/sdk/swift#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesAPI.comunicacionDeBajaAnulacion` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/voided" data-example="anular_factura"></div>
