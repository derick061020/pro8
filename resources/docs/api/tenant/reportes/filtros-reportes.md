---
title: Filtros de reportes
description: "Devuelve los establecimientos (id, description) para el filtro de los reportes."
sidebar_position: 1
sidebar_label: GET Filtros de reportes
---

# Filtros de reportes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/reports/filters</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve los establecimientos (`id`, `description`) para el filtro de los reportes.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

## Respuestas

### 200 — Filtros

```json
{
  "establishments": [
    {
      "id": 1,
      "description": "Oficina Principal"
    },
    {
      "id": 2,
      "description": "Sucursal Norte"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/reports/filters"></div>
