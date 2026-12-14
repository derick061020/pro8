---
title: Ver comprobante
description: "Devuelve un comprobante con sus datos de impresión"
sidebar_position: 1
sidebar_label: GET Ver comprobante
---

# Ver comprobante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/documents/find/{document_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve un comprobante con sus datos de impresión: cliente, totales, líneas, leyendas, vendedor, hash, QR, condición de pago y pagos.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador ve todos los registros; un vendedor solo los que registró él. Si el comprobante es de otro vendedor responde `404`.

**Formato de respuesta:** heredado `{data: ...}` sin campo `success`.

**Errores:** `404` `{success: false, message}` si no existe o no es accesible.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `document_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Comprobante

```json
{
  "data": {
    "series": "F001",
    "number": 1520,
    "document_type_id": "01",
    "date_of_issue": "2026-11-07",
    "time_of_issue": "10:11:11",
    "date_of_due": "2026-11-07",
    "currency_type_id": "PEN",
    "customer_name": "EMPRESA XYZ S.A.C.",
    "customer_number": "20501973522",
    "customer_address": "Av. 2 de Mayo 123, Lima, LIMA - LIMA - LIMA",
    "department_id": "15",
    "province_id": "1501",
    "district_id": "150101",
    "qr": "iVBORw0KGgoAAAANSUhEUgAA...",
    "total_taxed": 100.0,
    "total_exonerated": 0,
    "total_unaffected": 0,
    "total_exportation": 0,
    "total_free": 0,
    "total_igv": 18.0,
    "subtotal": 118.0,
    "total_discount_global": 0,
    "total": 118.0,
    "items": [
      {
        "quantity": 2,
        "unit_type_id": "NIU",
        "internal_id": "P0121",
        "description": "GASEOSA 500ML",
        "unit_price": 59.0,
        "total_discount": 0,
        "total": 118.0
      }
    ],
    "terms_condition": null,
    "legends": [
      {
        "code": "1000",
        "value": "CIENTO DIECIOCHO CON 00/100 SOLES"
      }
    ],
    "seller": {
      "id": 5,
      "name": "JUAN PEREZ"
    },
    "hash": "kJ8xQ2m0pZ3l7m9aB1c2d3e4f5g=",
    "user_name": "JUAN PEREZ",
    "payment_condition_id": "01",
    "payment_condition_name": "Contado",
    "payment_method_type_id": "01",
    "payment_method_type_description": "Efectivo",
    "payments": [
      {
        "payment_method_type_id": "01",
        "payment_method_type_description": "Efectivo",
        "reference": null,
        "payment": 118.0
      }
    ]
  }
}
```

### 404 — No encontrado

```json
{
  "success": false,
  "message": "No se encontró el comprobante solicitado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/documents/find/{document_id}"></div>
