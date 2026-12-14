---
title: Listar partners de restaurantes
description: Lista completa de partners del módulo de restaurantes en el sistema central.
sidebar_position: 1
sidebar_label: GET /api/restaurant/partner/list
---

# Listar partners de restaurantes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/partner/list</code></p>

Obtiene la lista completa de partners asociados al módulo de restaurantes registrados en el sistema central.

**Autenticación:** `SystemBearerAuth`.

## Respuestas

### 200 — Listado de partners

```json
{
  "success": true,
  "message": "Listado de Partners",
  "data": [
    {
      "id": 1,
      "full_name": "Gastronomía del Norte S.A.C.",
      "email": "contacto@norterestobar.pe",
      "gitlab_user": "gastrotech",
      "domain": "https://norterestobar.pe",
      "department_id": "15"
    }
  ]
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `sociosDeRestauranteListar`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#partners-de-restaurantes) | `SistemaDominioCentralApi::sociosDeRestauranteListar` |
| [JavaScript](/docs/api/system/sdk/javascript#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteListar` |
| [TypeScript](/docs/api/system/sdk/typescript#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteListar` |
| [Java](/docs/api/system/sdk/java#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteListar` |
| [Python](/docs/api/system/sdk/python#partners-de-restaurantes) | `SistemaDominioCentralApi.socios_de_restaurante_listar` |
| [C#](/docs/api/system/sdk/csharp#partners-de-restaurantes) | `SistemaDominioCentralApi.SociosDeRestauranteListarAsync` |
| [Go](/docs/api/system/sdk/go#partners-de-restaurantes) | `SistemaDominioCentralAPIService.SociosDeRestauranteListar` |
| [Ruby](/docs/api/system/sdk/ruby#partners-de-restaurantes) | `SistemaDominioCentralApi.socios_de_restaurante_listar` |
| [Kotlin](/docs/api/system/sdk/kotlin#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteListar` |
| [Dart](/docs/api/system/sdk/dart#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteListar` |
| [Swift](/docs/api/system/sdk/swift#partners-de-restaurantes) | `SistemaDominioCentralAPI.sociosDeRestauranteListar` |
<!-- /sdk-clients -->
