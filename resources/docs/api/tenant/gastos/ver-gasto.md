---
title: Ver gasto
description: "Devuelve el gasto con sus ítems y pagos."
sidebar_position: 2
sidebar_label: GET Ver gasto
---

# Ver gasto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/expenses/{expense_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve el gasto con sus ítems y pagos.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

**Errores:** `404` si no existe; `403` si es de otro vendedor.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `expense_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 25,
    "external_id": "4f1c2b8e-7a9d-4d1e-9a3b-2c6e8f0a1b2c",
    "number": "F001-4587",
    "number_full": "F001-4587",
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

### 403 — Registro de otro vendedor

```json
{
  "success": false,
  "message": "No tienes permiso para acceder a este registro."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/expenses/{expense_id}"></div>
