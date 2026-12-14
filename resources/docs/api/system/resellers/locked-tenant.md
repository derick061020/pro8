---
title: Bloquear o desbloquear un tenant individual
description: Alterna el bloqueo de acceso al panel y emisión para un tenant específico.
sidebar_position: 3
sidebar_label: POST /api/reseller/lockedTenant
---

# Bloquear o desbloquear un tenant individual

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/reseller/lockedTenant</code></p>

Alterna el bloqueo de acceso al panel y emisión para un tenant específico mediante su ID.

**Autenticación:** `SystemBearerAuth`.

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | integer | Sí | ID numérico del cliente/tenant en `system.clients`. |
| `locked_tenant` | boolean | Sí | `true` para suspender al cliente; `false` para activarlo. |

```json
{
  "id": 5,
  "locked_tenant": true
}
```

## Respuestas

### 200 — Estado del cliente actualizado

```json
{
  "success": true,
  "message": "Cliente bloqueado con éxito"
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `resellerBloquearTenant`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#revendedores-resellers) | `SistemaDominioCentralApi::resellerBloquearTenant` |
| [JavaScript](/docs/api/system/sdk/javascript#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearTenant` |
| [TypeScript](/docs/api/system/sdk/typescript#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearTenant` |
| [Java](/docs/api/system/sdk/java#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearTenant` |
| [Python](/docs/api/system/sdk/python#revendedores-resellers) | `SistemaDominioCentralApi.reseller_bloquear_tenant` |
| [C#](/docs/api/system/sdk/csharp#revendedores-resellers) | `SistemaDominioCentralApi.ResellerBloquearTenantAsync` |
| [Go](/docs/api/system/sdk/go#revendedores-resellers) | `SistemaDominioCentralAPIService.ResellerBloquearTenant` |
| [Ruby](/docs/api/system/sdk/ruby#revendedores-resellers) | `SistemaDominioCentralApi.reseller_bloquear_tenant` |
| [Kotlin](/docs/api/system/sdk/kotlin#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearTenant` |
| [Dart](/docs/api/system/sdk/dart#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearTenant` |
| [Swift](/docs/api/system/sdk/swift#revendedores-resellers) | `SistemaDominioCentralAPI.resellerBloquearTenant` |
<!-- /sdk-clients -->
