---
title: Buscar y validar comprobante electrónico
description: Consulta pública de un CPE con enlaces de descarga de XML, PDF y CDR.
sidebar_position: 1
sidebar_label: POST /api/consultas/search
---

# Buscar y validar comprobante electrónico

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/consultas/search</code></p>

Endpoint público para consulta y descarga de comprobantes electrónicos (factura, boleta, nota). Retorna enlaces de descarga de XML, PDF y CDR emitidos ante SUNAT.

**Autenticación:** ninguna.

Debes enviar `ruc_emisor` **o** `tenant_slug` para identificar al emisor.

## Cuerpo

`Content-Type: application/json`

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `ruc_emisor` | string | Condicional | RUC del emisor (11 dígitos). Obligatorio si no hay `tenant_slug`. |
| `tenant_slug` | string | Condicional | Subdominio del tenant emisor. |
| `series` | string | Sí | Serie del comprobante, ej. `F001`. |
| `number` | string | Sí | Número correlativo. |
| `customer_number` | string | Sí | Documento de identidad del receptor. |
| `total` | number | Sí | Importe total del comprobante. |
| `date_of_issue` | string (date) | Sí | Fecha de emisión `YYYY-MM-DD`. |

```json
{
  "ruc_emisor": "20601234567",
  "series": "F001",
  "number": "142",
  "customer_number": "20555555551",
  "total": 118.00,
  "date_of_issue": "2026-09-12"
}
```

## Respuestas

### 200 — Búsqueda realizada

```json
{
  "success": true,
  "message": "Comprobante encontrado",
  "data": [
    {
      "customer": "20555555551",
      "number": "F001-142",
      "total": "118.00",
      "download_xml": "https://miempresa.pro.uio.la/downloads/document/xml/abc-123",
      "download_pdf": "https://miempresa.pro.uio.la/downloads/document/pdf/abc-123",
      "download_cdr": "https://miempresa.pro.uio.la/downloads/document/cdr/abc-123"
    }
  ]
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `consultaPublicaDeComprobantes`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/system/sdk/php#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi::consultaPublicaDeComprobantes` |
| [JavaScript](/docs/api/system/sdk/javascript#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi.consultaPublicaDeComprobantes` |
| [TypeScript](/docs/api/system/sdk/typescript#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi.consultaPublicaDeComprobantes` |
| [Java](/docs/api/system/sdk/java#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi.consultaPublicaDeComprobantes` |
| [Python](/docs/api/system/sdk/python#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi.consulta_publica_de_comprobantes` |
| [C#](/docs/api/system/sdk/csharp#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi.ConsultaPublicaDeComprobantesAsync` |
| [Go](/docs/api/system/sdk/go#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasAPIService.ConsultaPublicaDeComprobantes` |
| [Ruby](/docs/api/system/sdk/ruby#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi.consulta_publica_de_comprobantes` |
| [Kotlin](/docs/api/system/sdk/kotlin#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi.consultaPublicaDeComprobantes` |
| [Dart](/docs/api/system/sdk/dart#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasApi.consultaPublicaDeComprobantes` |
| [Swift](/docs/api/system/sdk/swift#busqueda-publica-de-comprobantes) | `SinDominioFijoCualquierHostPblicasAPI.consultaPublicaDeComprobantes` |
<!-- /sdk-clients -->
