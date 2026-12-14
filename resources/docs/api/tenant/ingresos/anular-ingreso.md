---
title: Anular ingreso
description: "Anula el ingreso (estado 11)"
sidebar_position: 9
sidebar_label: POST Anular ingreso
---

# Anular ingreso

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/incomes/{income_id}/void</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Anula el ingreso (estado `11`): sus cobros dejan de contar y el dinero sale de la caja o cuenta donde entró. No se puede deshacer.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). Responde `200` con el ingreso anulado (ítems y cobros).

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `income_id` | integer | Sí | Id del ingreso. |

Sin cuerpo.

**Reglas:**
- Un ingreso ya anulado no se anula otra vez (`409`).
- Si el cobro en efectivo pertenece a una caja ya cerrada, la anulación **sí** se permite: esa caja no cambia y la salida del dinero se refleja en la siguiente caja que abra el cajero.

**Errores:**
- `409` si ya está anulado.
- `403` si el ingreso es de otro vendedor.
- `404` si no existe.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `income_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Anulado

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
    "state_type_id": "11",
    "state_type_description": "Anulado",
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
  },
  "message": "Ingreso anulado exitosamente"
}
```

### 409 — Ya anulado

```json
{
  "success": false,
  "message": "El ingreso ya está anulado."
}
```

### 403 — Registro de otro vendedor

```json
{
  "success": false,
  "message": "No tienes permiso para acceder a este registro."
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

<div class="docs-try" data-method="post" data-path="/api/incomes/{income_id}/void"></div>
