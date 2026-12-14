---
title: Listar clientes
description: Lista paginada de clientes del tenant.
sidebar_position: 2
sidebar_label: GET /api/persons/customers/records
---

# Listar clientes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/persons/customers/records</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Respuestas

### 200 — Lista paginada

```json
{
  "data": [
    {
      "id": 9,
      "description": "91241245 - ADMIN1",
      "name": "ADMIN1",
      "number": "91241245",
      "identity_document_type_id": "1",
      "address": "callao-ventanilla",
      "telephone": "921414124",
      "country_id": "PE",
      "district_id": "070106",
      "email": "joserc@gmail.com",
      "enabled": true,
      "identity_document_type_description": "DNI"
    }
  ]
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `listarPersonas`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#clientes) | `TenantDominioDelClienteClientesYProveedoresApi::listarPersonas` |
| [JavaScript](/docs/api/tenant/sdk/javascript#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.listarPersonas` |
| [TypeScript](/docs/api/tenant/sdk/typescript#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.listarPersonas` |
| [Java](/docs/api/tenant/sdk/java#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.listarPersonas` |
| [Python](/docs/api/tenant/sdk/python#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.listar_personas` |
| [C#](/docs/api/tenant/sdk/csharp#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.ListarPersonasAsync` |
| [Go](/docs/api/tenant/sdk/go#clientes) | `TenantDominioDelClienteClientesYProveedoresAPIService.ListarPersonas` |
| [Ruby](/docs/api/tenant/sdk/ruby#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.listar_personas` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.listarPersonas` |
| [Dart](/docs/api/tenant/sdk/dart#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.listarPersonas` |
| [Swift](/docs/api/tenant/sdk/swift#clientes) | `TenantDominioDelClienteClientesYProveedoresAPI.listarPersonas` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/persons/{tipo}/records"></div>
