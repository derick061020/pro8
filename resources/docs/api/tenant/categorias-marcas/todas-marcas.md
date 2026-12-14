---
title: Todas las marcas
description: "Lista completa de marcas (sin paginación) con fechas."
sidebar_position: 12
sidebar_label: GET Todas las marcas
---

# Todas las marcas

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/brands-records</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista completa de marcas (sin paginación) con fechas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Respuestas

### 200 — Marcas

```json
{
  "success": true,
  "data": [
    {
      "id": 4,
      "name": "COCA COLA",
      "created_at": "07-11-2026 03:25PM",
      "updated_at": "2026-11-07 15:25:40"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/brands-records"></div>
