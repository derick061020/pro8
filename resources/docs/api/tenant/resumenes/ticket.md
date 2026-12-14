---
title: Consultar ticket de resumen
description: Consulta el estado del ticket SUNAT de un resumen.
sidebar_position: 2
sidebar_label: POST /api/summaries/status
---

# Consultar ticket de resumen

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/summaries/status</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "external_id": "9a03b745-78c3-403d-afed-b9cef82be746",
  "ticket": "1550260529157"
}
```

## Respuestas

### 200 — Estado del ticket

```json
{
  "success": true,
  "data": {
    "filename": "20415963255-RA-20190126-1",
    "external_id": "0a1382c6-e639-46fc-a8ae-d4659b63c4bd"
  },
  "links": {
    "xml": "https://{subdominio}/downloads/voided/xml/{external_id}",
    "cdr": "https://{subdominio}/downloads/voided/cdr/{external_id}"
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `consultarTicketDeResumen`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#resumenes) | `TenantDominioDelClienteComprobantesApi::consultarTicketDeResumen` |
| [JavaScript](/docs/api/tenant/sdk/javascript#resumenes) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeResumen` |
| [TypeScript](/docs/api/tenant/sdk/typescript#resumenes) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeResumen` |
| [Java](/docs/api/tenant/sdk/java#resumenes) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeResumen` |
| [Python](/docs/api/tenant/sdk/python#resumenes) | `TenantDominioDelClienteComprobantesApi.consultar_ticket_de_resumen` |
| [C#](/docs/api/tenant/sdk/csharp#resumenes) | `TenantDominioDelClienteComprobantesApi.ConsultarTicketDeResumenAsync` |
| [Go](/docs/api/tenant/sdk/go#resumenes) | `TenantDominioDelClienteComprobantesAPIService.ConsultarTicketDeResumen` |
| [Ruby](/docs/api/tenant/sdk/ruby#resumenes) | `TenantDominioDelClienteComprobantesApi.consultar_ticket_de_resumen` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#resumenes) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeResumen` |
| [Dart](/docs/api/tenant/sdk/dart#resumenes) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeResumen` |
| [Swift](/docs/api/tenant/sdk/swift#resumenes) | `TenantDominioDelClienteComprobantesAPI.consultarTicketDeResumen` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/summaries/status" data-example="consultar_ticket_de_resumen"></div>
