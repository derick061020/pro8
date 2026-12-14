---
title: Ver lote
description: "Devuelve un lote."
sidebar_position: 20
sidebar_label: GET Ver lote
---

# Ver lote

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/item-lots-groups/{item_lots_group_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve un lote.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `item_lots_group_id` | integer | Sí | Id del lote. |

**Errores:**
- `404` si el registro no existe.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `item_lots_group_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Lote

```json
{
  "success": true,
  "data": {
    "id": 66,
    "code": "L2026-118",
    "quantity": 40.0,
    "date_of_due": "2027-03-31",
    "expired": false,
    "item": {
      "id": 52,
      "internal_id": "MED-AMOX",
      "description": "AMOXICILINA 500 MG X 100",
      "unit_type_id": "NIU"
    },
    "created_at": "2026-10-02 08:44:00"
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

<div class="docs-try" data-method="get" data-path="/api/item-lots-groups/{item_lots_group_id}"></div>
