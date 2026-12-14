---
title: Bloqueo global de administración
description: Bloquea o desbloquea de forma masiva el acceso a todos los tenants dependientes.
sidebar_position: 2
sidebar_label: POST /api/reseller/lockedAdmin
---

# Bloqueo global de administración

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/reseller/lockedAdmin</code></p>

Modifica el estado global del sistema para bloquear o desbloquear masivamente el acceso a todos los tenants dependientes.

**Autenticación:** `SystemBearerAuth`.

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `locked_admin` | boolean | Sí | `true` para bloquear a todos los tenants; `false` para desbloquearlos. |

```json
{
  "locked_admin": true
}
```

## Respuestas

### 200 — Estado actualizado

```json
{
  "success": true,
  "message": "Cuenta bloqueada"
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `resellerBloquearAdministrador`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#revendedores-resellers) | `SistemaDominioCentralApi::resellerBloquearAdministrador` |
| [JavaScript](/docs/api/system/sdk/javascript#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearAdministrador` |
| [TypeScript](/docs/api/system/sdk/typescript#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearAdministrador` |
| [Java](/docs/api/system/sdk/java#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearAdministrador` |
| [Python](/docs/api/system/sdk/python#revendedores-resellers) | `SistemaDominioCentralApi.reseller_bloquear_administrador` |
| [C#](/docs/api/system/sdk/csharp#revendedores-resellers) | `SistemaDominioCentralApi.ResellerBloquearAdministradorAsync` |
| [Go](/docs/api/system/sdk/go#revendedores-resellers) | `SistemaDominioCentralAPIService.ResellerBloquearAdministrador` |
| [Ruby](/docs/api/system/sdk/ruby#revendedores-resellers) | `SistemaDominioCentralApi.reseller_bloquear_administrador` |
| [Kotlin](/docs/api/system/sdk/kotlin#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearAdministrador` |
| [Dart](/docs/api/system/sdk/dart#revendedores-resellers) | `SistemaDominioCentralApi.resellerBloquearAdministrador` |
| [Swift](/docs/api/system/sdk/swift#revendedores-resellers) | `SistemaDominioCentralAPI.resellerBloquearAdministrador` |
<!-- /sdk-clients -->
