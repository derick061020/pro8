---
title: Ver ingreso
description: "Devuelve el ingreso con sus ítems y pagos."
sidebar_position: 2
sidebar_label: GET Ver ingreso
---

# Ver ingreso

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/incomes/{income_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve el ingreso con sus ítems y pagos.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

**Errores:** `404`; `403` si es de otro vendedor.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `income_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 8,
    "external_id": "9b2d4e6f-1a3c-4b5d-8e7f-0a1b2c3d4e5f",
    "number": "1",
    "number_full": "ING-1",
    "date_of_issue": "2026-11-07",
    "time_of_issue": "11:20:00",
    "state_type_id": "05",
    "state_type_description": "Aceptado",
    "currency_type_id": "PEN",
    "exchange_rate_sale": 1.0,
    "total": 120.0,
    "user_id": 5,
    "establishment_id": 1,
    "income_type_id": 1,
    "income_type_description": "Otros ingresos",
    "income_reason_id": 1,
    "income_reason_description": "Aporte de socio",
    "customer": "CARLOS RAMIREZ",
    "items": [
      {
        "id": 11,
        "description": "Aporte de capital",
        "total": 120.0
      }
    ],
    "payments": [
      {
        "id": 15,
        "date_of_payment": "2026-11-07",
        "payment_method_type_id": "01",
        "payment_method_type_description": "Efectivo",
        "destination_description": "CAJA - JUAN PEREZ",
        "reference": null,
        "payment": 120.0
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

<div class="docs-try" data-method="get" data-path="/api/incomes/{income_id}"></div>
