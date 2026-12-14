---
title: Registrar y enviar resumen
description: Genera el resumen diario y lo envía a SUNAT.
sidebar_position: 1
sidebar_label: POST /api/summaries
---

# Registrar y enviar resumen

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/summaries</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "fecha_de_emision_de_documentos": "2019-10-15",
  "codigo_tipo_proceso": "1"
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
| [PHP](/docs/api/tenant/sdk/php#resumenes) | `TenantDominioDelClienteComprobantesApi::crearResumenDiario` |
| [JavaScript](/docs/api/tenant/sdk/javascript#resumenes) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [TypeScript](/docs/api/tenant/sdk/typescript#resumenes) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [Java](/docs/api/tenant/sdk/java#resumenes) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [Python](/docs/api/tenant/sdk/python#resumenes) | `TenantDominioDelClienteComprobantesApi.crear_resumen_diario` |
| [C#](/docs/api/tenant/sdk/csharp#resumenes) | `TenantDominioDelClienteComprobantesApi.CrearResumenDiarioAsync` |
| [Go](/docs/api/tenant/sdk/go#resumenes) | `TenantDominioDelClienteComprobantesAPIService.CrearResumenDiario` |
| [Ruby](/docs/api/tenant/sdk/ruby#resumenes) | `TenantDominioDelClienteComprobantesApi.crear_resumen_diario` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#resumenes) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [Dart](/docs/api/tenant/sdk/dart#resumenes) | `TenantDominioDelClienteComprobantesApi.crearResumenDiario` |
| [Swift](/docs/api/tenant/sdk/swift#resumenes) | `TenantDominioDelClienteComprobantesAPI.crearResumenDiario` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/summaries" data-example="registrar_resumen_diario"></div>
