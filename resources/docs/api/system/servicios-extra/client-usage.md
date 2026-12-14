---
title: Consultar métricas de consumo de API por tenant
description: Reporte mensual de peticiones API del sistema central y de cada tenant.
sidebar_position: 1
sidebar_label: GET /api/extra-services/client-usage-apidocs
---

# Consultar métricas de consumo de API por tenant

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/extra-services/client-usage-apidocs</code></p>

Obtiene el reporte mensual del volumen de peticiones API consumidas tanto por el sistema central como por cada uno de los tenants administrados.

**Autenticación:** `SystemBearerAuth`.

## Parámetros de consulta

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `per_page` | integer | No | Registros por página (1 a 100). Por defecto `10`. |

Ejemplo: `/api/extra-services/client-usage-apidocs?per_page=15`

## Respuestas

### 200 — Reporte de consumo

```json
{
  "success": true,
  "data": {
    "system_usage": [
      {
        "month": "2026-09",
        "quantity": 1250
      }
    ],
    "clients": [
      {
        "client_id": 3,
        "client_name": "EMPRESA DEMO S.A.C.",
        "hostname": "demo.pro.uio.la",
        "quantity": 450,
        "month": "2026-09"
      }
    ]
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `consumoDeApidocsPorCliente`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#servicios-extra-y-metricas) | `SistemaDominioCentralApi::consumoDeApidocsPorCliente` |
| [JavaScript](/docs/api/system/sdk/javascript#servicios-extra-y-metricas) | `SistemaDominioCentralApi.consumoDeApidocsPorCliente` |
| [TypeScript](/docs/api/system/sdk/typescript#servicios-extra-y-metricas) | `SistemaDominioCentralApi.consumoDeApidocsPorCliente` |
| [Java](/docs/api/system/sdk/java#servicios-extra-y-metricas) | `SistemaDominioCentralApi.consumoDeApidocsPorCliente` |
| [Python](/docs/api/system/sdk/python#servicios-extra-y-metricas) | `SistemaDominioCentralApi.consumo_de_apidocs_por_cliente` |
| [C#](/docs/api/system/sdk/csharp#servicios-extra-y-metricas) | `SistemaDominioCentralApi.ConsumoDeApidocsPorClienteAsync` |
| [Go](/docs/api/system/sdk/go#servicios-extra-y-metricas) | `SistemaDominioCentralAPIService.ConsumoDeApidocsPorCliente` |
| [Ruby](/docs/api/system/sdk/ruby#servicios-extra-y-metricas) | `SistemaDominioCentralApi.consumo_de_apidocs_por_cliente` |
| [Kotlin](/docs/api/system/sdk/kotlin#servicios-extra-y-metricas) | `SistemaDominioCentralApi.consumoDeApidocsPorCliente` |
| [Dart](/docs/api/system/sdk/dart#servicios-extra-y-metricas) | `SistemaDominioCentralApi.consumoDeApidocsPorCliente` |
| [Swift](/docs/api/system/sdk/swift#servicios-extra-y-metricas) | `SistemaDominioCentralAPI.consumoDeApidocsPorCliente` |
<!-- /sdk-clients -->
