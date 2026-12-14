---
title: Obtener configuración de auto-registro
description: Planes, plan por defecto y base_url para el formulario de auto-registro.
sidebar_position: 1
sidebar_label: GET /api/guest-register
---

# Obtener configuración de auto-registro

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/guest-register</code></p>

Retorna la configuración para el formulario de auto-registro en apps móviles o landing pages: planes disponibles, plan por defecto y `base_url` del subdominio.

**Autenticación:** `SystemBearerAuth`.

## Respuestas

### 200 — Parámetros de inicialización

```json
{
  "success": true,
  "data": {
    "enable_guest_register": true,
    "base_url": ".pro.uio.la",
    "plan_default": 2,
    "plans": []
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `autoregistroDatosIniciales`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#auto-registro-de-tenants) | `SistemaDominioCentralApi::autoregistroDatosIniciales` |
| [JavaScript](/docs/api/system/sdk/javascript#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroDatosIniciales` |
| [TypeScript](/docs/api/system/sdk/typescript#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroDatosIniciales` |
| [Java](/docs/api/system/sdk/java#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroDatosIniciales` |
| [Python](/docs/api/system/sdk/python#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistro_datos_iniciales` |
| [C#](/docs/api/system/sdk/csharp#auto-registro-de-tenants) | `SistemaDominioCentralApi.AutoregistroDatosInicialesAsync` |
| [Go](/docs/api/system/sdk/go#auto-registro-de-tenants) | `SistemaDominioCentralAPIService.AutoregistroDatosIniciales` |
| [Ruby](/docs/api/system/sdk/ruby#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistro_datos_iniciales` |
| [Kotlin](/docs/api/system/sdk/kotlin#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroDatosIniciales` |
| [Dart](/docs/api/system/sdk/dart#auto-registro-de-tenants) | `SistemaDominioCentralApi.autoregistroDatosIniciales` |
| [Swift](/docs/api/system/sdk/swift#auto-registro-de-tenants) | `SistemaDominioCentralAPI.autoregistroDatosIniciales` |
<!-- /sdk-clients -->
