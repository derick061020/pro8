---
title: Nota de débito sin external_id
description: ND referenciando serie y número.
sidebar_position: 4
sidebar_label: POST ND sin external_id
---

# Nota de débito sin external_id

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/documents</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "serie_documento": "FD01",
  "numero_documento": "#",
  "fecha_de_emision": "2019-09-05",
  "hora_de_emision": "10:11:11",
  "codigo_tipo_documento": "08",
  "codigo_tipo_nota": "01",
  "motivo_o_sustento_de_nota": "Error al emitir comprobante",
  "codigo_tipo_moneda": "PEN",
  "numero_orden_de_compra": "0045467898",
  "documento_afectado": {
    "serie_documento": "F001",
    "numero_documento": "133",
    "codigo_tipo_documento": "01"
  },
  "datos_del_cliente_o_receptor": {
    "codigo_tipo_documento_identidad": "6",
    "numero_documento": "10414711225",
    "apellidos_y_nombres_o_razon_social": "EMPRESA XYZ S.A.",
    "codigo_pais": "PE",
    "ubigeo": "150101",
    "direccion": "Av. 2 de Mayo",
    "correo_electronico": "demo@gmail.com",
    "telefono": "427-1148"
  },
  "totales": {
    "total_exportacion": 0.0,
    "total_operaciones_gravadas": 100.0,
    "total_operaciones_inafectas": 0.0,
    "total_operaciones_exoneradas": 0.0,
    "total_operaciones_gratuitas": 0.0,
    "total_igv": 18.0,
    "total_impuestos": 18.0,
    "total_valor": 100,
    "total_venta": 118
  },
  "items": [
    {
      "codigo_interno": "P0121",
      "descripcion": "Inca Kola 250 ml",
      "codigo_producto_sunat": "51121703",
      "unidad_de_medida": "NIU",
      "cantidad": 2,
      "valor_unitario": 50,
      "codigo_tipo_precio": "01",
      "precio_unitario": 59,
      "codigo_tipo_afectacion_igv": "10",
      "total_base_igv": 100.0,
      "porcentaje_igv": 18,
      "total_igv": 18,
      "total_impuestos": 18,
      "total_valor_item": 100,
      "total_item": 118
    }
  ],
  "acciones": {
    "formato_pdf": "a4"
  }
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

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `emitirComprobanteFacturaBoletaNota`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi::emitirComprobanteFacturaBoletaNota` |
| [JavaScript](/docs/api/tenant/sdk/javascript#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [TypeScript](/docs/api/tenant/sdk/typescript#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [Java](/docs/api/tenant/sdk/java#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [Python](/docs/api/tenant/sdk/python#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi.emitir_comprobante_factura_boleta_nota` |
| [C#](/docs/api/tenant/sdk/csharp#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi.EmitirComprobanteFacturaBoletaNotaAsync` |
| [Go](/docs/api/tenant/sdk/go#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesAPIService.EmitirComprobanteFacturaBoletaNota` |
| [Ruby](/docs/api/tenant/sdk/ruby#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi.emitir_comprobante_factura_boleta_nota` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [Dart](/docs/api/tenant/sdk/dart#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [Swift](/docs/api/tenant/sdk/swift#notas-de-credito-y-debito) | `TenantDominioDelClienteComprobantesAPI.emitirComprobanteFacturaBoletaNota` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/documents" data-example="nota_de_d_bito_por_serie_y_n_mero"></div>
