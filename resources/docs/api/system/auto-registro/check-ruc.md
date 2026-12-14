---
title: Consultar datos de RUC en SUNAT
description: Razón social, nombre comercial y estado fiscal de un RUC de 11 dígitos.
sidebar_position: 3
sidebar_label: GET /api/guest-register/service/ruc/{number}
---

# Consultar datos de RUC en SUNAT

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/guest-register/service/ruc/{number}</code></p>

Consulta los datos fiscales oficiales de una empresa (razón social, nombre comercial y estado) mediante SUNAT o la API integrada.

**Autenticación:** `SystemBearerAuth`.

## Parámetros de ruta

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `number` | string | Sí | RUC de 11 dígitos. Ejemplo: `20600055511`. |

## Respuestas

### 200 — Datos del RUC

```json
{
  "success": true,
  "data": {
    "name": "TECNOLOGIAS E INNOVACION S.A.C.",
    "trade_name": "TECNOINNOVA"
  }
}
```

### 400 — RUC no encontrado

```json
{
  "success": false,
  "message": "El número de RUC ingresado no existe."
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `autoregistroConsultarRuc`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#auto-registro-de-tenants) | `SistemaDominioCentralApi::autoregistroConsultarRuc` |
| [JavaScript](/docs/api/system/sdk/javascript#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroConsultarRuc` |
| [TypeScript](/docs/api/system/sdk/typescript#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroConsultarRuc` |
| [Java](/docs/api/system/sdk/java#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroConsultarRuc` |
| [Python](/docs/api/system/sdk/python#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistro_consultar_ruc` |
| [C#](/docs/api/system/sdk/csharp#auto-registro-de-tenants) | `SistemaDominioCentralApi.AutoregistroConsultarRucAsync` |
| [Go](/docs/api/system/sdk/go#auto-registro-de-tenants) | `SistemaDominioCentralAPIService.AutoregistroConsultarRuc` |
| [Ruby](/docs/api/system/sdk/ruby#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistro_consultar_ruc` |
| [Kotlin](/docs/api/system/sdk/kotlin#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroConsultarRuc` |
| [Dart](/docs/api/system/sdk/dart#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroConsultarRuc` |
| [Swift](/docs/api/system/sdk/swift#auto-registro-de-tenants) | `SistemaDominioCentralAPI.autoregistroConsultarRuc` |
<!-- /sdk-clients -->
