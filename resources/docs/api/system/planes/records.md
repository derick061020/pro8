---
title: Listar planes disponibles
description: Catálogo de planes de suscripción activos para crear o renovar tenants.
sidebar_position: 1
sidebar_label: GET /api/plans
---

# Listar planes disponibles

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/plans</code></p>

Obtiene el catálogo de planes de suscripción activos para la creación o renovación de tenants. No requiere autenticación.

**Autenticación:** ninguna.

## Respuestas

### 200 — Listado de planes

```json
[
  {
    "id": 2,
    "name": "Plan Emprendedor",
    "pricing": 49.00,
    "limit_users": 3,
    "limit_documents": 1000
  },
  {
    "id": 3,
    "name": "Plan Ilimitado",
    "pricing": 99.00,
    "limit_users": 0,
    "limit_documents": 0
  }
]
```

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | integer | Identificador del plan (`plan_id` en otros endpoints). |
| `name` | string | Nombre comercial. |
| `pricing` | number | Precio. |
| `limit_users` | integer | Tope de usuarios. `0` = ilimitado. |
| `limit_documents` | integer | Tope de comprobantes. `0` = ilimitado. |
| `plan_documents` | array | Tipos de comprobante incluidos (si el plan los define). |

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `listarPlanes`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#planes) | `SistemaDominioCentralApi::listarPlanes` |
| [JavaScript](/docs/api/system/sdk/javascript#planes) | `SistemaDominioCentralApi.listarPlanes` |
| [TypeScript](/docs/api/system/sdk/typescript#planes) | `SistemaDominioCentralApi.listarPlanes` |
| [Java](/docs/api/system/sdk/java#planes) | `SistemaDominioCentralApi.listarPlanes` |
| [Python](/docs/api/system/sdk/python#planes) | `SistemaDominioCentralApi.listar_planes` |
| [C#](/docs/api/system/sdk/csharp#planes) | `SistemaDominioCentralApi.ListarPlanesAsync` |
| [Go](/docs/api/system/sdk/go#planes) | `SistemaDominioCentralAPIService.ListarPlanes` |
| [Ruby](/docs/api/system/sdk/ruby#planes) | `SistemaDominioCentralApi.listar_planes` |
| [Kotlin](/docs/api/system/sdk/kotlin#planes) | `SistemaDominioCentralApi.listarPlanes` |
| [Dart](/docs/api/system/sdk/dart#planes) | `SistemaDominioCentralApi.listarPlanes` |
| [Swift](/docs/api/system/sdk/swift#planes) | `SistemaDominioCentralAPI.listarPlanes` |
<!-- /sdk-clients -->
