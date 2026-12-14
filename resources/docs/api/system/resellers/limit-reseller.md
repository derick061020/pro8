---
title: Consultar límite de clientes contratados
description: Conteo de tenants registrados frente al límite máximo contratado del revendedor.
sidebar_position: 4
sidebar_label: GET /api/reseller/detailsLimitReseller
---

# Consultar límite de clientes contratados

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/reseller/detailsLimitReseller</code></p>

Obtiene el conteo total actual de empresas/tenants registrados frente al límite máximo contratado para la cuenta revendedora.

**Autenticación:** `SystemBearerAuth`.

## Respuestas

### 200 — Límites y conteo

```json
{
  "success": true,
  "data": {
    "total": 42,
    "limite": 100
  }
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `data.total` | integer | Tenants registrados en el sistema. |
| `data.limite` | integer | Límite máximo contratado de clientes. |

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `resellerLimites`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#revendedores-resellers) | `SistemaDominioCentralApi::resellerLimites` |
| [JavaScript](/docs/api/system/sdk/javascript#revendedores-resellers) | `SistemaDominioCentralApi.resellerLimites` |
| [TypeScript](/docs/api/system/sdk/typescript#revendedores-resellers) | `SistemaDominioCentralApi.resellerLimites` |
| [Java](/docs/api/system/sdk/java#revendedores-resellers) | `SistemaDominioCentralApi.resellerLimites` |
| [Python](/docs/api/system/sdk/python#revendedores-resellers) | `SistemaDominioCentralApi.reseller_limites` |
| [C#](/docs/api/system/sdk/csharp#revendedores-resellers) | `SistemaDominioCentralApi.ResellerLimitesAsync` |
| [Go](/docs/api/system/sdk/go#revendedores-resellers) | `SistemaDominioCentralAPIService.ResellerLimites` |
| [Ruby](/docs/api/system/sdk/ruby#revendedores-resellers) | `SistemaDominioCentralApi.reseller_limites` |
| [Kotlin](/docs/api/system/sdk/kotlin#revendedores-resellers) | `SistemaDominioCentralApi.resellerLimites` |
| [Dart](/docs/api/system/sdk/dart#revendedores-resellers) | `SistemaDominioCentralApi.resellerLimites` |
| [Swift](/docs/api/system/sdk/swift#revendedores-resellers) | `SistemaDominioCentralAPI.resellerLimites` |
<!-- /sdk-clients -->
