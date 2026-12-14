---
title: Factura con anticipos
description: Factura que deduce anticipos previos.
sidebar_position: 15
sidebar_label: POST Anticipos
---

# Factura con anticipos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/documents</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

## Cuerpo

`Content-Type: application/json`

```json
{
  "serie_documento": "F001",
  "numero_documento": "#",
  "fecha_de_emision": "2019-10-17",
  "hora_de_emision": "10:11:11",
  "codigo_tipo_operacion": "0101",
  "codigo_tipo_documento": "01",
  "codigo_tipo_moneda": "PEN",
  "fecha_de_vencimiento": "2019-10-17",
  "numero_orden_de_compra": "0045467898",
  "datos_del_cliente_o_receptor": {
    "codigo_tipo_documento_identidad": "6",
    "numero_documento": "10417844398",
    "apellidos_y_nombres_o_razon_social": "EMPRESA XYZ S.A.",
    "codigo_pais": "PE",
    "ubigeo": "150101",
    "direccion": "Av. 2 de Mayo",
    "correo_electronico": "demo@gmail.com",
    "telefono": "427-1148"
  },
  "totales": {
    "total_anticipos": 20.0,
    "total_descuentos": 20.0,
    "total_exportacion": 0.0,
    "total_operaciones_gravadas": 100.0,
    "total_operaciones_inafectas": 0.0,
    "total_operaciones_exoneradas": 0.0,
    "total_operaciones_gratuitas": 0.0,
    "total_igv": 14.4,
    "total_impuestos": 14.4,
    "total_valor": 80,
    "total_venta": 94.4
  },
  "descuentos": [
    {
      "codigo": "04",
      "descripcion": "Descuentos globales por anticipos gravados que afectan la base imponible del IGV/IVAP",
      "factor": 0.2,
      "monto": 20.0,
      "base": 100.0
    }
  ],
  "anticipos": [
    {
      "numero": "F001-9",
      "codigo_tipo_documento": "02",
      "monto": 20.0,
      "total": 23.6
    }
  ],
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
  "informacion_adicional": "Forma de pago:Efectivo|Caja: 1"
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
| [PHP](/docs/api/tenant/sdk/php#facturas) | `TenantDominioDelClienteComprobantesApi::emitirComprobanteFacturaBoletaNota` |
| [JavaScript](/docs/api/tenant/sdk/javascript#facturas) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [TypeScript](/docs/api/tenant/sdk/typescript#facturas) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [Java](/docs/api/tenant/sdk/java#facturas) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [Python](/docs/api/tenant/sdk/python#facturas) | `TenantDominioDelClienteComprobantesApi.emitir_comprobante_factura_boleta_nota` |
| [C#](/docs/api/tenant/sdk/csharp#facturas) | `TenantDominioDelClienteComprobantesApi.EmitirComprobanteFacturaBoletaNotaAsync` |
| [Go](/docs/api/tenant/sdk/go#facturas) | `TenantDominioDelClienteComprobantesAPIService.EmitirComprobanteFacturaBoletaNota` |
| [Ruby](/docs/api/tenant/sdk/ruby#facturas) | `TenantDominioDelClienteComprobantesApi.emitir_comprobante_factura_boleta_nota` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#facturas) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [Dart](/docs/api/tenant/sdk/dart#facturas) | `TenantDominioDelClienteComprobantesApi.emitirComprobanteFacturaBoletaNota` |
| [Swift](/docs/api/tenant/sdk/swift#facturas) | `TenantDominioDelClienteComprobantesAPI.emitirComprobanteFacturaBoletaNota` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/documents" data-example="factura_con_anticipos"></div>
