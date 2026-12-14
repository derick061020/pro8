---
title: Ver caja
description: "Devuelve los datos de una caja."
sidebar_position: 9
sidebar_label: GET Ver caja
---

# Ver caja

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/cash/record/{cash_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve los datos de una caja.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{data: ...}` sin campo `success`.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `cash_id` | integer | Sí | Id de la caja. |

**Errores:**
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `cash_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "data": {
    "id": 4,
    "user_id": 5,
    "user": "JUAN PEREZ",
    "date_opening": "2026-11-07",
    "time_opening": "08:00:12",
    "opening": "2026-11-07 08:00:12",
    "date_closed": null,
    "time_closed": null,
    "closed": " ",
    "beginning_balance": "100.0000",
    "beginning_balance_usd": 0.0,
    "final_balance": "0.0000",
    "income": "0.0000",
    "expense": null,
    "filename": null,
    "state_description": "Aperturada",
    "state": true,
    "reference_number": "CAJA-0004"
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/cash/record/{cash_id}"></div>
