---
title: Buscar productos
description: Filtra ítems por código interno o descripción.
sidebar_position: 4
sidebar_label: GET /api/document/search-items
---

# Buscar productos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document/search-items</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Pasa el término en el query `input`.

## Respuestas

### 200 — Resultados

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `buscarProductos`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#productos) | `TenantDominioDelClienteComprobantesApi::buscarProductos` |
| [JavaScript](/docs/api/tenant/sdk/javascript#productos) | `TenantDominioDelClienteComprobantesApi.buscarProductos` |
| [TypeScript](/docs/api/tenant/sdk/typescript#productos) | `TenantDominioDelClienteComprobantesApi.buscarProductos` |
| [Java](/docs/api/tenant/sdk/java#productos) | `TenantDominioDelClienteComprobantesApi.buscarProductos` |
| [Python](/docs/api/tenant/sdk/python#productos) | `TenantDominioDelClienteComprobantesApi.buscar_productos` |
| [C#](/docs/api/tenant/sdk/csharp#productos) | `TenantDominioDelClienteComprobantesApi.BuscarProductosAsync` |
| [Go](/docs/api/tenant/sdk/go#productos) | `TenantDominioDelClienteComprobantesAPIService.BuscarProductos` |
| [Ruby](/docs/api/tenant/sdk/ruby#productos) | `TenantDominioDelClienteComprobantesApi.buscar_productos` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#productos) | `TenantDominioDelClienteComprobantesApi.buscarProductos` |
| [Dart](/docs/api/tenant/sdk/dart#productos) | `TenantDominioDelClienteComprobantesApi.buscarProductos` |
| [Swift](/docs/api/tenant/sdk/swift#productos) | `TenantDominioDelClienteComprobantesAPI.buscarProductos` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document/search-items"></div>
