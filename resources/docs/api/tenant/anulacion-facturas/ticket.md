---
title: Consultar ticket de anulación
description: Estado del ticket de la comunicación de baja.
sidebar_position: 2
sidebar_label: POST /api/voided/status
---

# Consultar ticket de anulación

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/voided/status</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "external_id": "7de8774e-4f5f-490e-be70-80324f947feb",
  "ticket": "1550260573296"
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

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `consultarTicketDeAnulacion`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi::consultarTicketDeAnulacion` |
| [JavaScript](/docs/api/tenant/sdk/javascript#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeAnulacion` |
| [TypeScript](/docs/api/tenant/sdk/typescript#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeAnulacion` |
| [Java](/docs/api/tenant/sdk/java#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeAnulacion` |
| [Python](/docs/api/tenant/sdk/python#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.consultar_ticket_de_anulacion` |
| [C#](/docs/api/tenant/sdk/csharp#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.ConsultarTicketDeAnulacionAsync` |
| [Go](/docs/api/tenant/sdk/go#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesAPIService.ConsultarTicketDeAnulacion` |
| [Ruby](/docs/api/tenant/sdk/ruby#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.consultar_ticket_de_anulacion` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeAnulacion` |
| [Dart](/docs/api/tenant/sdk/dart#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesApi.consultarTicketDeAnulacion` |
| [Swift](/docs/api/tenant/sdk/swift#anulacion-de-facturas) | `TenantDominioDelClienteComprobantesAPI.consultarTicketDeAnulacion` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/voided/status" data-example="consultar_ticket_de_anulaci_n_de_factura"></div>
