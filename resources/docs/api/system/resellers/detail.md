---
title: Detalle de clientes del revendedor
description: Listado de tenants del revendedor con métricas de documentos y usuarios.
sidebar_position: 1
sidebar_label: POST /api/reseller/detail
---

# Detalle de clientes del revendedor

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/reseller/detail</code></p>

Retorna el listado completo de clientes/tenants asignados al revendedor, con métricas en tiempo real de documentos electrónicos generados y usuarios creados por cada tenant.

**Autenticación:** `SystemBearerAuth`.

## Respuestas

### 200 — Listado detallado

```json
[
  {
    "id": 12,
    "name": "INVERSIONES ABC S.A.C.",
    "number": "20609876543",
    "email": "admin@inversionesabc.pe",
    "hostname": {
      "fqdn": "abc.pro.uio.la"
    },
    "count_doc": 3420,
    "count_user": 4,
    "locked_tenant": false
  }
]
```

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | integer | ID del cliente en `system.clients`. |
| `count_doc` | integer | Total de comprobantes emitidos en el tenant. |
| `count_user` | integer | Total de usuarios del tenant. |
| `locked_tenant` | boolean | `true` si el tenant está bloqueado. |

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `resellerDetalle`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#revendedores-resellers) | `SistemaDominioCentralApi::resellerDetalle` |
| [JavaScript](/docs/api/system/sdk/javascript#revendedores-resellers) | `SistemaDominioCentralApi.resellerDetalle` |
| [TypeScript](/docs/api/system/sdk/typescript#revendedores-resellers) | `SistemaDominioCentralApi.resellerDetalle` |
| [Java](/docs/api/system/sdk/java#revendedores-resellers) | `SistemaDominioCentralApi.resellerDetalle` |
| [Python](/docs/api/system/sdk/python#revendedores-resellers) | `SistemaDominioCentralApi.reseller_detalle` |
| [C#](/docs/api/system/sdk/csharp#revendedores-resellers) | `SistemaDominioCentralApi.ResellerDetalleAsync` |
| [Go](/docs/api/system/sdk/go#revendedores-resellers) | `SistemaDominioCentralAPIService.ResellerDetalle` |
| [Ruby](/docs/api/system/sdk/ruby#revendedores-resellers) | `SistemaDominioCentralApi.reseller_detalle` |
| [Kotlin](/docs/api/system/sdk/kotlin#revendedores-resellers) | `SistemaDominioCentralApi.resellerDetalle` |
| [Dart](/docs/api/system/sdk/dart#revendedores-resellers) | `SistemaDominioCentralApi.resellerDetalle` |
| [Swift](/docs/api/system/sdk/swift#revendedores-resellers) | `SistemaDominioCentralAPI.resellerDetalle` |
<!-- /sdk-clients -->
