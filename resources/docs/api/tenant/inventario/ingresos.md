---
title: Ingreso de inventario
description: Registra un ingreso (`type: input`).
sidebar_position: 2
sidebar_label: POST Ingreso
---

# Ingreso de inventario

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/inventory/transaction</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "type": "input",
  "inventory_transaction_id": "03",
  "item_code": "CODPROD130",
  "quantity": 100,
  "warehouse_id": 1
}
```

## Respuestas

### 200 — Movimiento registrado

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `inventarioTransaccionIngresoSalida`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#inventario) | `TenantDominioDelClienteProductosEInventarioApi::inventarioTransaccionIngresoSalida` |
| [JavaScript](/docs/api/tenant/sdk/javascript#inventario) | `TenantDominioDelClienteProductosEInventarioApi.inventarioTransaccionIngresoSalida` |
| [TypeScript](/docs/api/tenant/sdk/typescript#inventario) | `TenantDominioDelClienteProductosEInventarioApi.inventarioTransaccionIngresoSalida` |
| [Java](/docs/api/tenant/sdk/java#inventario) | `TenantDominioDelClienteProductosEInventarioApi.inventarioTransaccionIngresoSalida` |
| [Python](/docs/api/tenant/sdk/python#inventario) | `TenantDominioDelClienteProductosEInventarioApi.inventario_transaccion_ingreso_salida` |
| [C#](/docs/api/tenant/sdk/csharp#inventario) | `TenantDominioDelClienteProductosEInventarioApi.InventarioTransaccionIngresoSalidaAsync` |
| [Go](/docs/api/tenant/sdk/go#inventario) | `TenantDominioDelClienteProductosEInventarioAPIService.InventarioTransaccionIngresoSalida` |
| [Ruby](/docs/api/tenant/sdk/ruby#inventario) | `TenantDominioDelClienteProductosEInventarioApi.inventario_transaccion_ingreso_salida` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#inventario) | `TenantDominioDelClienteProductosEInventarioApi.inventarioTransaccionIngresoSalida` |
| [Dart](/docs/api/tenant/sdk/dart#inventario) | `TenantDominioDelClienteProductosEInventarioApi.inventarioTransaccionIngresoSalida` |
| [Swift](/docs/api/tenant/sdk/swift#inventario) | `TenantDominioDelClienteProductosEInventarioAPI.inventarioTransaccionIngresoSalida` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/inventory/transaction" data-example="ingreso_de_inventario"></div>
