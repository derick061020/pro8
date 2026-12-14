---
title: Anular boletas con resumen
description: Baja de boletas mediante resumen diario de anulación.
sidebar_position: 1
sidebar_label: POST /api/summaries
---

# Anular boletas con resumen

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/summaries</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "fecha_de_emision_de_documentos": "2018-10-09",
  "codigo_tipo_proceso": "3",
  "documentos": [
    {
      "external_id": "f53084f9-6ad7-464f-97f5-ce987937094a",
      "motivo_anulacion": "Se duplico documento"
    }
  ]
}
```

## Respuestas

### 200 — Resumen registrado

```json
{
  "success": true,
  "data": {
    "external_id": "aa14c769-3df8-405c-a510-e00ef3634d72",
    "ticket": "1730915497341"
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `crearResumenDiario`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi::crearResumenDiario` |
| [JavaScript](/docs/api/tenant/sdk/javascript#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [TypeScript](/docs/api/tenant/sdk/typescript#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [Java](/docs/api/tenant/sdk/java#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [Python](/docs/api/tenant/sdk/python#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi.crear_resumen_diario` |
| [C#](/docs/api/tenant/sdk/csharp#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi.CrearResumenDiarioAsync` |
| [Go](/docs/api/tenant/sdk/go#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesAPIService.CrearResumenDiario` |
| [Ruby](/docs/api/tenant/sdk/ruby#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi.crear_resumen_diario` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [Dart](/docs/api/tenant/sdk/dart#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [Swift](/docs/api/tenant/sdk/swift#anulacion-de-boletas) | `TenantDominioDelClienteComprobantesAPI.crearResumenDiario` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/summaries" data-example="anular_boletas"></div>
