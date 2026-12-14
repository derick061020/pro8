---
title: Listar cotizaciones
description: Devuelve el listado de cotizaciones del tenant.
sidebar_position: 2
sidebar_label: GET /api/quotations/list
---

# Listar cotizaciones

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/quotations/list</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Respuestas

### 200 — Listado

```json
{
  "data": [
    {
      "id": 20,
      "external_id": "6012ffb7-a212-4a8b-8839-0e95374a9155",
      "number_full": "COT-20",
      "date_of_issue": "2023-09-21",
      "customer_name": "ALVAREZ MORENO JHEYSON ALBER",
      "customer_number": "10750058197",
      "currency_type_id": "PEN",
      "total_taxed": "132.73",
      "total_igv": "13.27",
      "total": "146.00",
      "state_type_id": "01",
      "state_type_description": "Registrado",
      "filename": "COT-20-20230921"
    }
  ]
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `listarCotizaciones`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi::listarCotizaciones` |
| [JavaScript](/docs/api/tenant/sdk/javascript#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.listarCotizaciones` |
| [TypeScript](/docs/api/tenant/sdk/typescript#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.listarCotizaciones` |
| [Java](/docs/api/tenant/sdk/java#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.listarCotizaciones` |
| [Python](/docs/api/tenant/sdk/python#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.listar_cotizaciones` |
| [C#](/docs/api/tenant/sdk/csharp#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.ListarCotizacionesAsync` |
| [Go](/docs/api/tenant/sdk/go#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosAPIService.ListarCotizaciones` |
| [Ruby](/docs/api/tenant/sdk/ruby#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.listar_cotizaciones` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.listarCotizaciones` |
| [Dart](/docs/api/tenant/sdk/dart#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.listarCotizaciones` |
| [Swift](/docs/api/tenant/sdk/swift#cotizaciones) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosAPI.listarCotizaciones` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/quotations/list"></div>
