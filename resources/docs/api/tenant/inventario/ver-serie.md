---
title: Ver serie
description: "Devuelve una serie."
sidebar_position: 18
sidebar_label: GET Ver serie
---

# Ver serie

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/item-lots/{item_lot_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve una serie.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). Un vendedor solo ve las de su almacén (`403` si no).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `item_lot_id` | integer | Sí | Id de la serie. |

**Errores:**
- `403` si la serie está en otro almacén.
- `404` si el registro no existe.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `item_lot_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Serie

```json
{
  "success": true,
  "data": {
    "id": 880,
    "series": "IMEI356938035643809",
    "date": "2026-10-20",
    "state": "Activo",
    "available": true,
    "item": {
      "id": 41,
      "internal_id": "CEL-X10",
      "description": "CELULAR X10",
      "unit_type_id": "NIU"
    },
    "warehouse": {
      "id": 3,
      "description": "Almacén - Tienda Centro"
    },
    "origin": {
      "type": "purchase",
      "id": 790
    },
    "created_at": "2026-10-20 15:30:12"
  }
}
```

### 403 — Registro de otro almacén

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

<div class="docs-try" data-method="get" data-path="/api/item-lots/{item_lot_id}"></div>
