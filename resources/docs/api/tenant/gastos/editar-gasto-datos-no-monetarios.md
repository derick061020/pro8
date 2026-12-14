---
title: Editar gasto (datos no monetarios)
description: "Edita datos que no mueven dinero."
sidebar_position: 3
sidebar_label: PUT Editar gasto (datos no monetarios)
---

# Editar gasto (datos no monetarios)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/expenses/{expense_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Edita datos que no mueven dinero. Acepta `PUT` o `PATCH`; todos los campos son opcionales. Cualquier otro campo enviado (p. ej. `total`) se **ignora**.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `number` | string | No | Número del comprobante (máx. 255, puede ser `null`). |
| `expense_type_id` | integer | No | Tipo de gasto existente. |
| `expense_reason_id` | integer | No | Motivo de gasto existente. |
| `supplier_id` | integer | No | Proveedor existente (se actualizan también su nombre y número guardados en el gasto). |
| `items` | array | No | Solo cambia la descripción de ítems existentes: `[{id, description}]` (`id` = id del ítem del gasto, ver *Ver gasto*). El monto de cada ítem no cambia. |

**Errores:** `409` si el gasto está anulado; `422` si un id no existe; `404`; `403`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `expense_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "number": "F001-4588",
  "expense_type_id": 1,
  "expense_reason_id": 2,
  "supplier_id": 14,
  "items": [
    {
      "id": 40,
      "description": "Servicio de limpieza noviembre (2 turnos)"
    }
  ]
}
```

## Respuestas

### 200 — Editado

```json
{
  "success": true,
  "data": {
    "id": 25,
    "external_id": "4f1c2b8e-7a9d-4d1e-9a3b-2c6e8f0a1b2c",
    "number": "F001-4588",
    "number_full": "F001-4588",
    "date_of_issue": "2026-11-07",
    "time_of_issue": "10:15:00",
    "state_type_id": "05",
    "state_type_description": "Aceptado",
    "currency_type_id": "PEN",
    "exchange_rate_sale": 1.0,
    "total": 50.0,
    "user_id": 5,
    "establishment_id": 1,
    "expense_type_id": 1,
    "expense_type_description": "FACTURA",
    "expense_reason_id": 2,
    "expense_reason_description": "Servicios",
    "supplier_id": 14,
    "supplier": {
      "name": "SERVICIOS GENERALES S.A.C.",
      "number": "20456789123"
    },
    "items": [
      {
        "id": 40,
        "description": "Servicio de limpieza noviembre",
        "total": 50.0
      }
    ],
    "payments": [
      {
        "id": 31,
        "date_of_payment": "2026-11-07",
        "payment_method_type_id": "01",
        "payment_method_type_description": "Efectivo",
        "destination_description": "CAJA - JUAN PEREZ",
        "reference": null,
        "payment": 50.0
      }
    ]
  },
  "message": "Registro actualizado"
}
```

### 409 — Anulado

```json
{
  "success": false,
  "message": "El registro está anulado y no se puede editar."
}
```

### 403 — Registro de otro vendedor

```json
{
  "success": false,
  "message": "No tienes permiso para acceder a este registro."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="put" data-path="/api/expenses/{expense_id}"></div>
