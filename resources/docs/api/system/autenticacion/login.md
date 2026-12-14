---
title: Iniciar sesión de administrador
description: Autentica al administrador central y devuelve el api_token personal.
sidebar_position: 1
sidebar_label: POST /api/login
---

# Iniciar sesión de administrador

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/login</code></p>

Autentica a un usuario administrador del sistema central y genera o retorna su `api_token` personal para consumir los endpoints protegidos.

**Autenticación:** ninguna.

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `email` | string (email) | Sí | Correo del usuario administrador central. |
| `password` | string | Sí | Contraseña del administrador. |

```json
{
  "email": "admin@pro9.pe",
  "password": "Admin*2026#"
}
```

## Respuestas

### 200 — Inicio de sesión exitoso

```json
{
  "success": true,
  "message": "Login exitoso",
  "token": "a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9",
  "user": {
    "name": "Super Administrador",
    "email": "admin@pro9.pe"
  }
}
```

Usa `token` en el encabezado `Authorization: Bearer <token>` para el resto de la API (excepto WhatsApp).

### 401 — Credenciales incorrectas

```json
{
  "success": false,
  "message": "Las credenciales proporcionadas son incorrectas."
}
```

### 422 — Validación

```json
{
  "message": "Los datos proporcionados no son válidos.",
  "errors": {
    "email": ["El campo email es obligatorio."],
    "password": ["El campo password es obligatorio."]
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `loginSystem`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#autenticacion) | `SistemaDominioCentralApi::loginSystem` |
| [JavaScript](/docs/api/system/sdk/javascript#autenticacion) | `SistemaDominioCentralApi.loginSystem` |
| [TypeScript](/docs/api/system/sdk/typescript#autenticacion) | `SistemaDominioCentralApi.loginSystem` |
| [Java](/docs/api/system/sdk/java#autenticacion) | `SistemaDominioCentralApi.loginSystem` |
| [Python](/docs/api/system/sdk/python#autenticacion) | `SistemaDominioCentralApi.login_system` |
| [C#](/docs/api/system/sdk/csharp#autenticacion) | `SistemaDominioCentralApi.LoginSystemAsync` |
| [Go](/docs/api/system/sdk/go#autenticacion) | `SistemaDominioCentralAPIService.LoginSystem` |
| [Ruby](/docs/api/system/sdk/ruby#autenticacion) | `SistemaDominioCentralApi.login_system` |
| [Kotlin](/docs/api/system/sdk/kotlin#autenticacion) | `SistemaDominioCentralApi.loginSystem` |
| [Dart](/docs/api/system/sdk/dart#autenticacion) | `SistemaDominioCentralApi.loginSystem` |
| [Swift](/docs/api/system/sdk/swift#autenticacion) | `SistemaDominioCentralAPI.loginSystem` |
<!-- /sdk-clients -->
