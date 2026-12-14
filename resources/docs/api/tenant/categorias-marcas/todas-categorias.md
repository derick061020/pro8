---
title: Todas las categorías
description: "Lista completa de categorías (sin paginación) con imagen y fechas."
sidebar_position: 11
sidebar_label: GET Todas las categorías
---

# Todas las categorías

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/categories-records</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista completa de categorías (sin paginación) con imagen y fechas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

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
      "image_url": "https://empresa.dominio/logo/imagen-no-disponible.jpg",
      "created_at": "07-11-2026 03:20PM",
      "updated_at": "2026-11-07 15:20:11"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/categories-records"></div>
