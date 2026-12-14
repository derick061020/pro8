---
title: Buscar partners de restaurantes
description: Búsqueda de partners por ID, nombre, correo, usuario de GitLab o dominio.
sidebar_position: 3
sidebar_label: POST /api/restaurant/partner/search
---

# Buscar partners de restaurantes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/partner/search</code></p>

Realiza búsquedas de partners por ID, nombre, correo, usuario de GitLab o dominio.

**Autenticación:** `SystemBearerAuth`.

## Cuerpo

`Content-Type: application/json`

Todos los campos son opcionales; combina los que necesites como filtro.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | integer | ID del partner. |
| `full_name` | string | Nombre o fragmento. |
| `email` | string | Correo o fragmento. |
| `gitlab_user` | string | Usuario de GitLab. |
| `domain` | string | Dominio. |

```json
{
  "full_name": "Gastronomía",
  "email": "contacto@"
}
```

## Respuestas

### 200 — Búsqueda completada

```json
{
  "success": true,
  "message": "Partners encontrados",
  "data": []
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `sociosDeRestauranteBuscar`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#partners-de-restaurantes) | `SistemaDominioCentralApi::sociosDeRestauranteBuscar` |
| [JavaScript](/docs/api/system/sdk/javascript#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteBuscar` |
| [TypeScript](/docs/api/system/sdk/typescript#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteBuscar` |
| [Java](/docs/api/system/sdk/java#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteBuscar` |
| [Python](/docs/api/system/sdk/python#partners-de-restaurantes) | `SistemaDominioCentralApi.socios_de_restaurante_buscar` |
| [C#](/docs/api/system/sdk/csharp#partners-de-restaurantes) | `SistemaDominioCentralApi.SociosDeRestauranteBuscarAsync` |
| [Go](/docs/api/system/sdk/go#partners-de-restaurantes) | `SistemaDominioCentralAPIService.SociosDeRestauranteBuscar` |
| [Ruby](/docs/api/system/sdk/ruby#partners-de-restaurantes) | `SistemaDominioCentralApi.socios_de_restaurante_buscar` |
| [Kotlin](/docs/api/system/sdk/kotlin#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteBuscar` |
| [Dart](/docs/api/system/sdk/dart#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteBuscar` |
| [Swift](/docs/api/system/sdk/swift#partners-de-restaurantes) | `SistemaDominioCentralAPI.sociosDeRestauranteBuscar` |
<!-- /sdk-clients -->
