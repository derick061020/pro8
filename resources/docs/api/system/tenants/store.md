---
title: Crear nueva empresa / tenant
description: Aprovisiona un tenant con base de datos, subdominio y credenciales de administrador.
sidebar_position: 1
sidebar_label: POST /api/tenants
---

# Crear nueva empresa / tenant

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/tenants</code></p>

Aprovisiona de forma automatizada un nuevo tenant (empresa cliente):

1. Registra el cliente en la base de datos central (`system.clients`).
2. Crea una base de datos propia e independiente (`tenancy_{id}`).
3. Ejecuta las migraciones del tenant y siembra catálogos de SUNAT.
4. Vincula el subdominio en `system.hostnames` (`{subdomain}.pro.uio.la`).
5. Genera credenciales de acceso para el usuario administrador del tenant.

:::warning Tiempo de espera

El proceso puede tardar entre 20 y 45 segundos según la carga del servidor.

:::

**Autenticación:** `SystemBearerAuth`.

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `ruc` | string | Sí | RUC de 11 dígitos, único en el sistema. |
| `subdomain` | string | Sí | Subdominio único (letras, números y guiones). |
| `email` | string (email) | Sí | Correo del administrador de la nueva empresa. |
| `plan_id` | integer | Sí | ID del plan (ver [`GET /api/plans`](../planes/records)). |

```json
{
  "ruc": "20601234567",
  "subdomain": "miempresa",
  "email": "contacto@miempresa.com",
  "plan_id": 2
}
```

## Respuestas

### 200 — Empresa creada

```json
{
  "message": "Empresa creada exitosamente",
  "password": "jK92lMnPq8"
}
```

`password` es la contraseña generada para el administrador del tenant. Entrégala al cliente; no se vuelve a mostrar.

### 400 — Error de aprovisionamiento

```json
{
  "success": false,
  "message": "Error al crear la base de datos del cliente."
}
```

### 422 — Validación

```json
{
  "message": "Los datos proporcionados no son válidos.",
  "errors": {
    "ruc": ["El campo ruc ya ha sido tomado."],
    "subdomain": ["Existen caracteres no validos."]
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `crearTenant`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#tenants-empresas) | `SistemaDominioCentralApi::crearTenant` |
| [JavaScript](/docs/api/system/sdk/javascript#tenants-empresas) | `SistemaDominioCentralApi.crearTenant` |
| [TypeScript](/docs/api/system/sdk/typescript#tenants-empresas) | `SistemaDominioCentralApi.crearTenant` |
| [Java](/docs/api/system/sdk/java#tenants-empresas) | `SistemaDominioCentralApi.crearTenant` |
| [Python](/docs/api/system/sdk/python#tenants-empresas) | `SistemaDominioCentralApi.crear_tenant` |
| [C#](/docs/api/system/sdk/csharp#tenants-empresas) | `SistemaDominioCentralApi.CrearTenantAsync` |
| [Go](/docs/api/system/sdk/go#tenants-empresas) | `SistemaDominioCentralAPIService.CrearTenant` |
| [Ruby](/docs/api/system/sdk/ruby#tenants-empresas) | `SistemaDominioCentralApi.crear_tenant` |
| [Kotlin](/docs/api/system/sdk/kotlin#tenants-empresas) | `SistemaDominioCentralApi.crearTenant` |
| [Dart](/docs/api/system/sdk/dart#tenants-empresas) | `SistemaDominioCentralApi.crearTenant` |
| [Swift](/docs/api/system/sdk/swift#tenants-empresas) | `SistemaDominioCentralAPI.crearTenant` |
<!-- /sdk-clients -->
