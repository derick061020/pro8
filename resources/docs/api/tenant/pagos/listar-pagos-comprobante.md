---
title: Listar pagos de un comprobante
description: "Lista los pagos registrados de un comprobante."
sidebar_position: 3
sidebar_label: GET Listar pagos de un comprobante
---

# Listar pagos de un comprobante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document-payments/records/{document_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista los pagos registrados de un comprobante.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{data: ...}` sin campo `success`. Sin paginación. `date_of_payment` viene en formato `DD/MM/YYYY`.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `document_id` | integer | Sí | Id del comprobante. |

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `document_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Pagos

```json
{
  "data": [
    {
      "id": 57,
      "date_of_payment": "07/11/2026",
      "payment_method_type_description": "Yape",
      "destination_description": "BCP - PEN - YAPE EMPRESA",
      "reference": "YAPE 4587",
      "filename": null,
      "payment": "30.00",
      "payment_received": null,
      "payment_received_description": "-"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document-payments/records/{document_id}"></div>
