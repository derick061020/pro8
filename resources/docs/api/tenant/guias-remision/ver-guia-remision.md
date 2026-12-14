---
title: Ver guía de remisión
description: "Devuelve una guía con sus datos de impresión"
sidebar_position: 15
sidebar_label: GET Ver guía de remisión
---

# Ver guía de remisión

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/dispatch/find/{dispatch_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve una guía con sus datos de impresión: destinatario, motivo, modo, peso, direcciones de partida y llegada, conductor, transportista, líneas, observaciones, QR de SUNAT y hash.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador ve todos los registros; un vendedor solo los que registró él. Si la guía es de otro vendedor responde `404`.

**Formato de respuesta:** heredado `{data: ...}` sin campo `success`.

**Errores:** `404` `{success: false, message}`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `dispatch_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Guía

```json
{
  "data": {
    "series": "T001",
    "number": 15,
    "document_type_id": "09",
    "date_of_issue": "2026-11-07",
    "time_of_issue": "10:11:11",
    "date_of_shipping": "2026-11-07",
    "customer_name": "EMPRESA XYZ S.A.C.",
    "customer_number": "20501973522",
    "customer_address": "Av. 2 de Mayo 123, Lima, Lima, Lima",
    "department_id": "15",
    "province_id": "1501",
    "district_id": "150101",
    "transfer_reason_type_id": "01",
    "transfer_reason_description": "Venta",
    "transport_mode_type_id": "02",
    "unit_type_id": "KGM",
    "total_weight": 12.5,
    "packages_number": 2,
    "container_number": null,
    "origin": {
      "country_id": "PE",
      "location_id": "150101",
      "address": "Av. Los Olivos 100, Lima",
      "code": "0000"
    },
    "delivery": {
      "country_id": "PE",
      "location_id": "150101",
      "address": "Av. 2 de Mayo 123, Lima",
      "code": "0000"
    },
    "license_plate": "ABC123",
    "driver": {
      "identity_document_type_id": "1",
      "number": "40000000",
      "name": "CARLOS RAMOS LUNA",
      "license": "Q40000000",
      "telephone": "987654321"
    },
    "dispatcher": null,
    "items": [
      {
        "quantity": 24.0,
        "unit_type_id": "NIU",
        "description": "GASEOSA 500ML"
      }
    ],
    "observations": "Traslado por venta F001-1520",
    "terms_condition": null,
    "legends": null,
    "qr_url": "https://e-factura.sunat.gob.pe/v1/contribuyente/gre/comprobantes/descargaqr?hashqr=...",
    "hash": "YWJjMTIzaGFzaA="
  }
}
```

### 404 — No encontrada

```json
{
  "success": false,
  "message": "No se encontró la guía de remisión solicitada."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/dispatch/find/{dispatch_id}"></div>
