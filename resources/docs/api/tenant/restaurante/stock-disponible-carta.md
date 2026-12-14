---
title: Stock disponible de la carta
description: "Devuelve el stock de restaurante de cada producto"
sidebar_position: 10
sidebar_label: GET Stock disponible de la carta
---

# Stock disponible de la carta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/items/stock</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve el stock de restaurante de cada producto: `stock`, `quantity_reserved` (comprometido en mesas abiertas) y `available` (= stock − reservado, mínimo 0).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

## Respuestas

### 200 — Stock

```json
{
  "success": true,
  "data": [
    {
      "item_id": 15,
      "stock": "40.00",
      "quantity_reserved": "4.00",
      "available": "36.00"
    }
  ]
}
```

### 200 — Error

```json
{
  "success": false,
  "message": "Error al obtener el stock: ..."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/items/stock"></div>
