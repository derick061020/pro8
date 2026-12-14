---
title: Crear cliente
description: Registra un cliente (persona tipo customers).
sidebar_position: 1
sidebar_label: POST /api/person
---

# Crear cliente

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/person</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

| Campo | Tipo | Obligatorio |
|---|---|---|
| `number` | string | Sí |
| `name` | string | Sí |
| `type` | string | No (`customers`) |
| `identity_document_type_id` | string | No |

## Cuerpo

`Content-Type: application/json`

```json
{
  "type": "customers",
  "identity_document_type_id": "1",
  "number": "72346556",
  "name": "Pedro Diaz",
  "trade_name": "Nombre Comercial",
  "country_id": "PE",
  "address": "Urb Sesquicentenario Vipol Callao",
  "telephone": "954533737",
  "perception_agent": false,
  "percentage_perception": 0,
  "more_address": [],
  "location_id": []
}
```

## Respuestas

### 200 — Cliente registrado

```json
{
  "success": true,
  "msg": "Cliente registrado con éxito",
  "data": {
    "id": 55,
    "description": "72346556 - Pedro Diaz",
    "name": "Pedro Diaz",
    "number": "72346556",
    "identity_document_type_id": "1",
    "address": "Urb Sesquicentenario Vipol Callao",
    "telephone": "954533737",
    "country_id": "PE",
    "selected": false
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `crearClienteProveedorAppClasica`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#clientes) | `TenantDominioDelClienteClientesYProveedoresApi::crearClienteProveedorAppClasica` |
| [JavaScript](/docs/api/tenant/sdk/javascript#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.crearClienteProveedorAppClasica` |
| [TypeScript](/docs/api/tenant/sdk/typescript#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.crearClienteProveedorAppClasica` |
| [Java](/docs/api/tenant/sdk/java#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.crearClienteProveedorAppClasica` |
| [Python](/docs/api/tenant/sdk/python#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.crear_cliente_proveedor_app_clasica` |
| [C#](/docs/api/tenant/sdk/csharp#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.CrearClienteProveedorAppClasicaAsync` |
| [Go](/docs/api/tenant/sdk/go#clientes) | `TenantDominioDelClienteClientesYProveedoresAPIService.CrearClienteProveedorAppClasica` |
| [Ruby](/docs/api/tenant/sdk/ruby#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.crear_cliente_proveedor_app_clasica` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.crearClienteProveedorAppClasica` |
| [Dart](/docs/api/tenant/sdk/dart#clientes) | `TenantDominioDelClienteClientesYProveedoresApi.crearClienteProveedorAppClasica` |
| [Swift](/docs/api/tenant/sdk/swift#clientes) | `TenantDominioDelClienteClientesYProveedoresAPI.crearClienteProveedorAppClasica` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/person" data-example="crear_cliente"></div>
