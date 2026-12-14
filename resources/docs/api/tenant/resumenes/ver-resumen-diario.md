---
title: Ver resumen diario
description: "Devuelve un resumen diario con su estado, la respuesta de SUNAT y los comprobantes que incluye."
sidebar_position: 4
sidebar_label: GET Ver resumen diario
---

# Ver resumen diario

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/summaries/{summary_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve un resumen diario con su estado, la respuesta de SUNAT y los comprobantes que incluye.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `summary_id` | integer | Sí | Id interno del resumen (`data[].id` del listado). |

**Campos del detalle (además de los del listado):**

| Campo | Tipo | Descripción |
|---|---|---|
| `response` | objeto o null | Última respuesta de SUNAT: `code` (`0` = aceptado), `description` y `notes` (observaciones). `null` si aún no hay respuesta. |
| `documents[]` | array | Comprobantes incluidos: `id`, `external_id`, `document_type_id`, `series`, `number`, `number_full`, `date_of_issue`, `customer_number`, `customer_name`, `currency_type_id`, `total`, `state_type_id` (estado **actual** del comprobante), `state_type_description` y `description` (en una baja, el motivo). |

Estados (`state_type_id`): `01` registrado, `03` enviado (esperando respuesta: falta consultar el ticket), `05` aceptado, `09` rechazado. `pending_ticket: true` indica que el envío está en `03`.

**Errores:**
- `404` si no existe.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `summary_id` | ruta | sí | `` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 12,
    "external_id": "a65c9dcc-477e-4b3f-884a-971c56b3d923",
    "identifier": "RC-20261107-1",
    "date_of_issue": "2026-11-07",
    "date_of_reference": "2026-11-06",
    "soap_type_id": "02",
    "state_type_id": "05",
    "state_type_description": "Aceptado",
    "ticket": "1793296089424",
    "documents_count": 2,
    "pending_ticket": false,
    "links": {
      "xml": "https://empresa.dominio/downloads/summary/xml/a65c9dcc-477e-4b3f-884a-971c56b3d923",
      "cdr": "https://empresa.dominio/downloads/summary/cdr/a65c9dcc-477e-4b3f-884a-971c56b3d923"
    },
    "summary_status_type_id": "1",
    "summary_status_type_description": "Adicionar",
    "unknown_error_status_response": false,
    "manually_regularized": false,
    "created_at": "2026-11-07 08:30:12",
    "updated_at": "2026-11-07 08:31:02",
    "response": {
      "code": "0",
      "description": "El Resumen diario RC-20261107-1, ha sido aceptado",
      "notes": []
    },
    "documents": [
      {
        "id": 3051,
        "external_id": "0c4b1e7a-55d2-4c8e-9f1a-2b3c4d5e6f70",
        "document_type_id": "03",
        "series": "B001",
        "number": 1520,
        "number_full": "B001-1520",
        "date_of_issue": "2026-11-06",
        "customer_number": "45879632",
        "customer_name": "ANA TORRES",
        "currency_type_id": "PEN",
        "total": 59.0,
        "state_type_id": "05",
        "state_type_description": "Aceptado",
        "description": null
      },
      {
        "id": 3052,
        "external_id": "0c4b1e7a-55d2-4c8e-9f1a-2b3c4d5e6f70",
        "document_type_id": "03",
        "series": "B001",
        "number": 1521,
        "number_full": "B001-1521",
        "date_of_issue": "2026-11-06",
        "customer_number": "-",
        "customer_name": "CLIENTES VARIOS",
        "currency_type_id": "PEN",
        "total": 12.5,
        "state_type_id": "05",
        "state_type_description": "Aceptado",
        "description": null
      }
    ]
  }
}
```

### 404 — No existe

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/summaries/{summary_id}"></div>
