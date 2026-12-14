---
title: Registrar nuevo tenant con autoactivación
description: Crea y activa un tenant desde la app móvil o un sitio público, sin confirmación por correo.
sidebar_position: 2
sidebar_label: POST /api/guest-register
---

# Registrar nuevo tenant con autoactivación

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/guest-register</code></p>

Registra una empresa cliente desde la app móvil o un sitio web público, aprovisionando el entorno y activando al usuario administrador de inmediato, sin confirmación por correo.

**Autenticación:** `SystemBearerAuth`.

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `number` | string | Sí | RUC de 11 dígitos. |
| `name` | string | Sí | Razón social o nombre comercial. |
| `email` | string (email) | Sí | Correo del usuario administrador. |
| `password` | string | Sí | Contraseña del administrador. |
| `password_confirmation` | string | Sí | Confirmación de la contraseña. |
| `subdomain` | string | Sí | Subdominio del tenant. |
| `plan_id` | integer | Sí | ID del plan asignado. |
| `phone` | string | No | Teléfono de contacto. |

```json
{
  "number": "20600055511",
  "name": "TECNOLOGIAS E INNOVACION S.A.C.",
  "email": "gerencia@tecnoinnova.pe",
  "password": "ClaveSegura2026!",
  "password_confirmation": "ClaveSegura2026!",
  "subdomain": "tecnoinnova",
  "plan_id": 2,
  "phone": "987654321"
}
```

## Respuestas

### 200 — Tenant creado y activado

```json
{
  "success": true,
  "message": "Cuenta registrada correctamente.",
  "data": {
    "name": "TECNOLOGIAS E INNOVACION S.A.C.",
    "email": "gerencia@tecnoinnova.pe",
    "subdomain": "tecnoinnova",
    "url": "https://tecnoinnova.pro.uio.la"
  }
}
```

### 400 — Error de creación

```json
{
  "success": false,
  "message": "No se pudo registrar la cuenta."
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `autoregistroCrearTenant`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#auto-registro-de-tenants) | `SistemaDominioCentralApi::autoregistroCrearTenant` |
| [JavaScript](/docs/api/system/sdk/javascript#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroCrearTenant` |
| [TypeScript](/docs/api/system/sdk/typescript#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroCrearTenant` |
| [Java](/docs/api/system/sdk/java#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroCrearTenant` |
| [Python](/docs/api/system/sdk/python#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistro_crear_tenant` |
| [C#](/docs/api/system/sdk/csharp#auto-registro-de-tenants) | `SistemaDominioCentralApi.AutoregistroCrearTenantAsync` |
| [Go](/docs/api/system/sdk/go#auto-registro-de-tenants) | `SistemaDominioCentralAPIService.AutoregistroCrearTenant` |
| [Ruby](/docs/api/system/sdk/ruby#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistro_crear_tenant` |
| [Kotlin](/docs/api/system/sdk/kotlin#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroCrearTenant` |
| [Dart](/docs/api/system/sdk/dart#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroCrearTenant` |
| [Swift](/docs/api/system/sdk/swift#auto-registro-de-tenants) | `SistemaDominioCentralAPI.autoregistroCrearTenant` |
<!-- /sdk-clients -->
