---
title: Guía de remisión transportista
description: Emite una guía tipo remitente con datos de transportista, chofer y vehículo.
sidebar_position: 4
sidebar_label: POST Guía transportista
---

# Guía de remisión transportista

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/dispatches</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

El chofer y el vehículo son obligatorios. El chofer secundario y el vehículo secundario son opcionales.

## Cuerpo

`Content-Type: application/json`

```json
{
  "serie_documento": "T001",
  "numero_documento": "#",
  "fecha_de_emision": "2024-11-12",
  "hora_de_emision": "10:11:11",
  "codigo_tipo_documento": "09",
  "datos_del_emisor": {
    "codigo_pais": "PE",
    "ubigeo": "150101",
    "direccion": "Av. 2 de Mayo",
    "correo_electronico": "demo@gmail.com",
    "telefono": "427-1148",
    "codigo_del_domicilio_fiscal": "0000"
  },
  "datos_del_cliente_o_receptor": {
    "codigo_tipo_documento_identidad": "6",
    "numero_documento": "10414711225",
    "apellidos_y_nombres_o_razon_social": "EMPRESA XYZ S.A.",
    "nombre_comercial": "EMPRESA XYZ S.A.",
    "codigo_pais": "PE",
    "ubigeo": "150101",
    "direccion": "Av. 2 de Mayo",
    "correo_electronico": "demo@gmail.com",
    "telefono": "427-1148"
  },
  "codigo_modo_transporte": "01",
  "codigo_motivo_traslado": "01",
  "descripcion_motivo_traslado": "El cliente solicito envia a su trabajo en ...",
  "fecha_de_traslado": "2024-11-12",
  "indicador_de_transbordo": false,
  "unidad_peso_total": "KGM",
  "peso_total": 30.0,
  "numero_de_bultos": 1,
  "direccion_partida": {
    "ubigeo": "150101",
    "direccion": "PUNTO A"
  },
  "direccion_llegada": {
    "ubigeo": "150101",
    "direccion": "PUNTO 2"
  },
  "transportista": {
    "codigo_tipo_documento_identidad": "6",
    "numero_documento": "10417844398",
    "apellidos_y_nombres_o_razon_social": "TRANSPORTES DEMO S.A.C",
    "numero_mtc": ""
  },
  "chofer": {
    "codigo_tipo_documento_identidad": "1",
    "numero_documento": "4177874",
    "nombres": "Juan Perez",
    "numero_licencia": "A76023452",
    "telefono": "923131232"
  },
  "vehiculo": {
    "numero_de_placa": "A011254",
    "certificado_habilitacion_vehicular": "1212121212",
    "modelo": "YARIS",
    "marca": "TOYOTA"
  },
  "items": [
    {
      "codigo_interno": "P0121",
      "cantidad": 2
    }
  ]
}
```

## Respuestas

### 200 — Guía generada

```json
{
  "success": true,
  "data": {
    "number": "T001-6",
    "filename": "11111111111-09-T001-6",
    "external_id": "e6ed6e38-a44f-427d-9c3d-3026feb6b0e0"
  }
}
```

<!-- sdk-clients -->
## Nombre en el SDK

El cuerpo de la consulta es el JSON de la sección Cuerpo. Si instalas el paquete generado en `sdks/`, esa misma petición es el método `emitirGuiaDeRemisionRemitente09`.

| Lenguaje | Llamada |
|---|---|
| [PHP](/docs/api/tenant/sdk/php#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi::emitirGuiaDeRemisionRemitente09` |
| [JavaScript](/docs/api/tenant/sdk/javascript#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.emitirGuiaDeRemisionRemitente09` |
| [TypeScript](/docs/api/tenant/sdk/typescript#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.emitirGuiaDeRemisionRemitente09` |
| [Java](/docs/api/tenant/sdk/java#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.emitirGuiaDeRemisionRemitente09` |
| [Python](/docs/api/tenant/sdk/python#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.emitir_guia_de_remision_remitente09` |
| [C#](/docs/api/tenant/sdk/csharp#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.EmitirGuiaDeRemisionRemitente09Async` |
| [Go](/docs/api/tenant/sdk/go#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinAPIService.EmitirGuiaDeRemisionRemitente09` |
| [Ruby](/docs/api/tenant/sdk/ruby#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.emitir_guia_de_remision_remitente09` |
| [Kotlin](/docs/api/tenant/sdk/kotlin#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.emitirGuiaDeRemisionRemitente09` |
| [Dart](/docs/api/tenant/sdk/dart#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinApi.emitirGuiaDeRemisionRemitente09` |
| [Swift](/docs/api/tenant/sdk/swift#guias-de-remision) | `TenantDominioDelClienteGuasDeRemisinAPI.emitirGuiaDeRemisionRemitente09` |
<!-- /sdk-clients -->

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/dispatches" data-example="gu_a_remitente_con_datos_de_transportista"></div>
