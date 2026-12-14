---
title: Generar CPE desde nota de venta
description: Convierte una nota de venta en factura o boleta.
sidebar_position: 2
sidebar_label: POST /api/sale-note/{id}/generate-cpe
---

# Generar CPE desde nota de venta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/sale-note/{id}/generate-cpe</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "codigo_tipo_documento": "01",
  "serie_documento": "F001",
  "numero_documento": "#",
  "fecha_de_emision": "2021-04-09",
  "hora_de_emision": "18:00:00",
  "fecha_de_vencimiento": "2021-04-09",
  "codigo_condicion_de_pago": "01"
}
```

## Respuestas

### 200 — Comprobante generado

La respuesta típica de `POST /api/documents` incluye `success`, `data` (número, `external_id`, QR) y `links` a XML, PDF y CDR.

```json
{
  "success": true,
  "data": {
    "number": "F001-1",
    "filename": "20123456789-01-F001-1",
    "external_id": "uuid"
  },
  "links": {
    "xml": "https://{subdominio}/downloads/document/xml/{external_id}",
    "pdf": "https://{subdominio}/downloads/document/pdf/{external_id}",
    "cdr": "https://{subdominio}/downloads/document/cdr/{external_id}"
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `generarComprobanteDesdeNotaDeVenta`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi::generarComprobanteDesdeNotaDeVenta` |
| [JavaScript](/docs/api/tenant/sdk/javascript#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.generarComprobanteDesdeNotaDeVenta` |
| [TypeScript](/docs/api/tenant/sdk/typescript#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.generarComprobanteDesdeNotaDeVenta` |
| [Java](/docs/api/tenant/sdk/java#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.generarComprobanteDesdeNotaDeVenta` |
| [Python](/docs/api/tenant/sdk/python#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.generar_comprobante_desde_nota_de_venta` |
| [C#](/docs/api/tenant/sdk/csharp#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.GenerarComprobanteDesdeNotaDeVentaAsync` |
| [Go](/docs/api/tenant/sdk/go#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosAPIService.GenerarComprobanteDesdeNotaDeVenta` |
| [Ruby](/docs/api/tenant/sdk/ruby#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.generar_comprobante_desde_nota_de_venta` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.generarComprobanteDesdeNotaDeVenta` |
| [Dart](/docs/api/tenant/sdk/dart#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosApi.generarComprobanteDesdeNotaDeVenta` |
| [Swift](/docs/api/tenant/sdk/swift#notas-de-venta) | `TenantDominioDelClienteNotasDeVentaCotizacionesYPedidosAPI.generarComprobanteDesdeNotaDeVenta` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/sale-note/{id}/generate-cpe" data-example="generar_comprobante_desde_nota_de_venta"></div>
