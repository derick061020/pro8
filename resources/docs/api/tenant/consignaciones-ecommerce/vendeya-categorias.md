---
title: Vendeya: categorías
description: "Todas las categorías de productos."
sidebar_position: 15
sidebar_label: GET Vendeya: categorías
---

# Vendeya: categorías

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/sellnow/categories</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Todas las categorías de productos.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

## Respuestas

### 200 — Categorías

```json
{
  "success": true,
  "data": [
    {
      "id": 7,
      "name": "BEBIDAS",
      "image": "imagen-no-disponible.jpg",
      "created_at": "2026-10-01T14:00:00.000000Z",
      "updated_at": "2026-10-01T14:00:00.000000Z"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/sellnow/categories"></div>
