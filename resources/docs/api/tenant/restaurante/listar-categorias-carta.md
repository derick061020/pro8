---
title: Listar categorías de la carta
description: "Lista todas las categorías de productos."
sidebar_position: 9
sidebar_label: GET Listar categorías de la carta
---

# Listar categorías de la carta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/categories</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista todas las categorías de productos.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

## Respuestas

### 200 — Categorías

```json
{
  "success": true,
  "data": [
    {
      "id": 3,
      "name": "PLATOS DE FONDO",
      "image": null,
      "created_at": "2026-10-01 10:00:00",
      "updated_at": "2026-10-01 10:00:00"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/categories"></div>
