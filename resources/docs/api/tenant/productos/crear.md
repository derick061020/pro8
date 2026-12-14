---
title: Registrar producto
description: Crea un producto o servicio.
sidebar_position: 1
sidebar_label: POST /api/item
---

# Registrar producto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/item</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "id": null,
  "item_type_id": "01",
  "internal_id": "rrr",
  "item_code": null,
  "item_code_gs1": null,
  "description": "apk",
  "name": "apk",
  "second_name": null,
  "unit_type_id": "NIU",
  "currency_type_id": "PEN",
  "sale_unit_price": "500",
  "purchase_unit_price": 0,
  "has_isc": false,
  "system_isc_type_id": null,
  "percentage_isc": 0,
  "suggested_price": 0,
  "sale_affectation_igv_type_id": "10",
  "purchase_affectation_igv_type_id": "10",
  "calculate_quantity": false,
  "stock": 0,
  "stock_min": 0,
  "has_igv": true,
  "has_perception": false,
  "item_unit_types": [],
  "percentage_of_profit": 0,
  "percentage_perception": 0,
  "image": null,
  "image_url": null,
  "temp_path": null,
  "is_set": false,
  "account_id": null,
  "category_id": null,
  "brand_id": null,
  "date_of_due": null,
  "lot_code": null,
  "lots_enabled": false,
  "lots": []
}
```

## Respuestas

### 200 — Producto creado

```json
{
  "success": true,
  "msg": "Producto registrado con éxito",
  "data": {
    "id": 290,
    "item_id": 290,
    "name": "apk",
    "full_description": "j2 - apk",
    "description": "apk",
    "currency_type_id": "PEN",
    "internal_id": "j2",
    "sale_unit_price": "500.00",
    "unit_type_id": "NIU",
    "sale_affectation_igv_type_id": "10",
    "has_igv": true
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `crearProductoAppClasica`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#productos) | `TenantDominioDelClienteProductosEInventarioApi::crearProductoAppClasica` |
| [JavaScript](/docs/api/tenant/sdk/javascript#productos) | `TenantDominioDelClienteProductosEInventarioApi.crearProductoAppClasica` |
| [TypeScript](/docs/api/tenant/sdk/typescript#productos) | `TenantDominioDelClienteProductosEInventarioApi.crearProductoAppClasica` |
| [Java](/docs/api/tenant/sdk/java#productos) | `TenantDominioDelClienteProductosEInventarioApi.crearProductoAppClasica` |
| [Python](/docs/api/tenant/sdk/python#productos) | `TenantDominioDelClienteProductosEInventarioApi.crear_producto_app_clasica` |
| [C#](/docs/api/tenant/sdk/csharp#productos) | `TenantDominioDelClienteProductosEInventarioApi.CrearProductoAppClasicaAsync` |
| [Go](/docs/api/tenant/sdk/go#productos) | `TenantDominioDelClienteProductosEInventarioAPIService.CrearProductoAppClasica` |
| [Ruby](/docs/api/tenant/sdk/ruby#productos) | `TenantDominioDelClienteProductosEInventarioApi.crear_producto_app_clasica` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#productos) | `TenantDominioDelClienteProductosEInventarioApi.crearProductoAppClasica` |
| [Dart](/docs/api/tenant/sdk/dart#productos) | `TenantDominioDelClienteProductosEInventarioApi.crearProductoAppClasica` |
| [Swift](/docs/api/tenant/sdk/swift#productos) | `TenantDominioDelClienteProductosEInventarioAPI.crearProductoAppClasica` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/item" data-example="crear_producto"></div>
