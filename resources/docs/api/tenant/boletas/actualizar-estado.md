---
title: Actualizar estado de boleta
description: El cambio de estado de boletas usa el mismo endpoint que las facturas.
sidebar_position: 10
sidebar_label: POST Actualizar estado
---

# Actualizar estado de boleta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/documents/updatedocumentstatus</code></p>

No hay un endpoint distinto para boletas. Usa [Actualizar estado del documento](/docs/api/tenant/facturas/actualizar-estado) con el `external_id` de la boleta.

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Consulta el cuerpo y la respuesta en la página de facturas.

## Respuestas

### 200 — Estado actualizado

Misma respuesta que en facturas: `{ "success": true }`.

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `actualizarEstadoDeComprobante`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#boletas) | `TenantDominioDelClienteComprobantesApi::actualizarEstadoDeComprobante` |
| [JavaScript](/docs/api/tenant/sdk/javascript#boletas) | `TenantDominioDelClienteComprobantesApi.actualizarEstadoDeComprobante` |
| [TypeScript](/docs/api/tenant/sdk/typescript#boletas) | `TenantDominioDelClienteComprobantesApi.actualizarEstadoDeComprobante` |
| [Java](/docs/api/tenant/sdk/java#boletas) | `TenantDominioDelClienteComprobantesApi.actualizarEstadoDeComprobante` |
| [Python](/docs/api/tenant/sdk/python#boletas) | `TenantDominioDelClienteComprobantesApi.actualizar_estado_de_comprobante` |
| [C#](/docs/api/tenant/sdk/csharp#boletas) | `TenantDominioDelClienteComprobantesApi.ActualizarEstadoDeComprobanteAsync` |
| [Go](/docs/api/tenant/sdk/go#boletas) | `TenantDominioDelClienteComprobantesAPIService.ActualizarEstadoDeComprobante` |
| [Ruby](/docs/api/tenant/sdk/ruby#boletas) | `TenantDominioDelClienteComprobantesApi.actualizar_estado_de_comprobante` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#boletas) | `TenantDominioDelClienteComprobantesApi.actualizarEstadoDeComprobante` |
| [Dart](/docs/api/tenant/sdk/dart#boletas) | `TenantDominioDelClienteComprobantesApi.actualizarEstadoDeComprobante` |
| [Swift](/docs/api/tenant/sdk/swift#boletas) | `TenantDominioDelClienteComprobantesAPI.actualizarEstadoDeComprobante` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/documents/updatedocumentstatus" data-example="actualizar_estado_de_un_comprobante"></div>
