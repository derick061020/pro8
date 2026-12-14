---
title: Ver mesa
description: "Devuelve una mesa con su pedido actual y su opening_token."
sidebar_position: 15
sidebar_label: GET Ver mesa
---

# Ver mesa

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/table/{restaurant_table_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve una mesa con su pedido actual y su `opening_token`.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Devuelve `{table: {...}}`.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id de la mesa. |

**Errores:**
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `restaurant_table_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Mesa

```json
{
  "table": {
    "id": 7,
    "status": "notavailable",
    "products": [
      {
        "id": 15,
        "name": "LOMO SALTADO",
        "quantity": 2,
        "price": 32.0,
        "note": "sin cebolla"
      }
    ],
    "total": 64.0,
    "personas": 2,
    "cliente": null,
    "label": "M7",
    "shape": "CUADRADO",
    "environment": "Salón",
    "waiter": "CARLOS RAMOS",
    "order_status": "pending",
    "delivery": null,
    "opening_token": 1762536000
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/table/{restaurant_table_id}"></div>
