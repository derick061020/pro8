---
title: Catálogos para el formulario de producto
description: "Categorías y unidades de medida activas para el formulario de producto."
sidebar_position: 14
sidebar_label: GET Catálogos para el formulario de producto
---

# Catálogos para el formulario de producto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/items/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Categorías y unidades de medida activas para el formulario de producto.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

## Respuestas

### 200 — Catálogos

```json
{
  "categories": [
    {
      "id": 7,
      "name": "BEBIDAS",
      "selected": false
    }
  ],
  "unit_types": [
    {
      "id": "NIU",
      "description": "Unidad",
      "symbol": "und"
    },
    {
      "id": "ZZ",
      "description": "Servicio",
      "symbol": null
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/items/tables"></div>
