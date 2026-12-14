---
title: Comandas por estado
description: "Devuelve las comandas agrupadas por estado"
sidebar_position: 29
sidebar_label: GET Comandas por estado
---

# Comandas por estado

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/command-status/items/{restaurant_table_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve las comandas agrupadas por estado: `productsStatusReceived` (1), `productsStatusProcessing` (2), `productsStatusToDeliver` (3) y `productsStatusDelivered` (4, las últimas 20). Es la vista de cocina/bar.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id de la mesa. Usa `0` para ver las comandas de **todas** las mesas. |

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `restaurant_table_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Comandas

```json
{
  "success": true,
  "data": {
    "productsStatusReceived": [
      {
        "id": 31,
        "name": "LOMO SALTADO",
        "quantity": 2,
        "note": "sin cebolla",
        "modifiers_applied": [],
        "status": 1,
        "status_description": "Recibido",
        "mesa_id": 7,
        "mesa": "M7",
        "environment_id": null,
        "environment": "Salón",
        "preparation_area_id": 1,
        "preparation_area_name": "Cocina",
        "created_at": "2026-11-07T18:20:11.000000Z",
        "updated_at": "2026-11-07T18:20:11.000000Z"
      }
    ],
    "productsStatusProcessing": [],
    "productsStatusToDeliver": [],
    "productsStatusDelivered": []
  },
  "message": "Listado de productos por estados.",
  "id": "7"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/command-status/items/{restaurant_table_id}"></div>
