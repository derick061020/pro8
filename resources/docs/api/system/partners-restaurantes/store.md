---
title: Registrar nuevo partner de restaurante
description: Alta de un partner para integración con el ecosistema de restaurantes.
sidebar_position: 2
sidebar_label: POST /api/restaurant/partner/store
---

# Registrar nuevo partner de restaurante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/partner/store</code></p>

Da de alta un nuevo partner para integración con el ecosistema de restaurantes.

**Autenticación:** `SystemBearerAuth`.

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `full_name` | string | Sí | Razón social o nombre del partner. |
| `email` | string (email) | Sí | Correo de contacto. |
| `gitlab_user` | string | Sí | Usuario de GitLab asociado. |
| `domain` | string (uri) | Sí | Dominio público del partner. |
| `department_id` | string | Sí | Código de departamento / ubigeo. |

```json
{
  "full_name": "Corporación Gastronómica Lima S.A.C.",
  "email": "admin@corpgastro.pe",
  "gitlab_user": "corpgastro_dev",
  "domain": "https://corpgastro.pe",
  "department_id": "15"
}
```

## Respuestas

### 200 — Partner registrado

```json
{
  "success": true,
  "message": "Partner registrado exitosamente",
  "data": {}
}
```

### 422 — Validación o datos duplicados

```json
{
  "message": "Los datos proporcionados no son válidos."
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `sociosDeRestauranteCrear`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#partners-de-restaurantes) | `SistemaDominioCentralApi::sociosDeRestauranteCrear` |
| [JavaScript](/docs/api/system/sdk/javascript#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteCrear` |
| [TypeScript](/docs/api/system/sdk/typescript#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteCrear` |
| [Java](/docs/api/system/sdk/java#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteCrear` |
| [Python](/docs/api/system/sdk/python#partners-de-restaurantes) | `SistemaDominioCentralApi.socios_de_restaurante_crear` |
| [C#](/docs/api/system/sdk/csharp#partners-de-restaurantes) | `SistemaDominioCentralApi.SociosDeRestauranteCrearAsync` |
| [Go](/docs/api/system/sdk/go#partners-de-restaurantes) | `SistemaDominioCentralAPIService.SociosDeRestauranteCrear` |
| [Ruby](/docs/api/system/sdk/ruby#partners-de-restaurantes) | `SistemaDominioCentralApi.socios_de_restaurante_crear` |
| [Kotlin](/docs/api/system/sdk/kotlin#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteCrear` |
| [Dart](/docs/api/system/sdk/dart#partners-de-restaurantes) | `SistemaDominioCentralApi.sociosDeRestauranteCrear` |
| [Swift](/docs/api/system/sdk/swift#partners-de-restaurantes) | `SistemaDominioCentralAPI.sociosDeRestauranteCrear` |
<!-- /sdk-clients -->
