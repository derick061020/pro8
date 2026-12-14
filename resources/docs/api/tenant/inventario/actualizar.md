---
title: Actualizar producto desde inventario
description: La actualización de ítems usa el mismo endpoint que Productos.
sidebar_position: 3
sidebar_label: POST Actualizar producto
---

# Actualizar producto desde inventario

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/items/{id}/update</code></p>

El alta de movimientos no cambia el maestro del ítem. Para editar un producto usa [Editar producto](/docs/api/tenant/productos/editar).

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Respuestas

### 200 — Producto actualizado

Misma respuesta que en [Editar producto](/docs/api/tenant/productos/editar).

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `actualizarProductoAppClasica`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#inventario) | `TenantDominioDelClienteProductosEInventarioApi::actualizarProductoAppClasica` |
| [JavaScript](/docs/api/tenant/sdk/javascript#inventario) | `TenantDominioDelClienteProductosEInventarioApi.actualizarProductoAppClasica` |
| [TypeScript](/docs/api/tenant/sdk/typescript#inventario) | `TenantDominioDelClienteProductosEInventarioApi.actualizarProductoAppClasica` |
| [Java](/docs/api/tenant/sdk/java#inventario) | `TenantDominioDelClienteProductosEInventarioApi.actualizarProductoAppClasica` |
| [Python](/docs/api/tenant/sdk/python#inventario) | `TenantDominioDelClienteProductosEInventarioApi.actualizar_producto_app_clasica` |
| [C#](/docs/api/tenant/sdk/csharp#inventario) | `TenantDominioDelClienteProductosEInventarioApi.ActualizarProductoAppClasicaAsync` |
| [Go](/docs/api/tenant/sdk/go#inventario) | `TenantDominioDelClienteProductosEInventarioAPIService.ActualizarProductoAppClasica` |
| [Ruby](/docs/api/tenant/sdk/ruby#inventario) | `TenantDominioDelClienteProductosEInventarioApi.actualizar_producto_app_clasica` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#inventario) | `TenantDominioDelClienteProductosEInventarioApi.actualizarProductoAppClasica` |
| [Dart](/docs/api/tenant/sdk/dart#inventario) | `TenantDominioDelClienteProductosEInventarioApi.actualizarProductoAppClasica` |
| [Swift](/docs/api/tenant/sdk/swift#inventario) | `TenantDominioDelClienteProductosEInventarioAPI.actualizarProductoAppClasica` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/items/{id}/update" data-example="editar_producto"></div>
