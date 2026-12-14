---
title: Ver método de gasto
description: "Devuelve un registro."
sidebar_position: 12
sidebar_label: GET Ver método de gasto
---

# Ver método de gasto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/expense-method-types/{expense_method_type_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve un registro.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Errores:** `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `expense_method_type_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 1,
    "description": "CAJA GENERAL",
    "has_card": false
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

<div class="docs-try" data-method="get" data-path="/api/expense-method-types/{expense_method_type_id}"></div>
