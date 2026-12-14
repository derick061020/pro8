---
title: Etiquetas de precio activas
description: "Etiquetas de precio activas, ordenadas por posición (las que aparecen en item_unit_types[].prices[] de los listados de venta)."
sidebar_position: 17
sidebar_label: GET Etiquetas de precio activas
---

# Etiquetas de precio activas

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/price-labels/active</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Etiquetas de precio activas, ordenadas por posición (las que aparecen en `item_unit_types[].prices[]` de los listados de venta). `label_default` es el nombre del precio principal.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. Incluye además `label_default`.

## Respuestas

### 200 — Etiquetas

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "position": 1,
      "label": "Precio público",
      "is_active": true,
      "is_default": true,
      "created_at": "2026-01-10 09:00:00",
      "updated_at": "2026-01-10 09:00:00"
    },
    {
      "id": 2,
      "position": 2,
      "label": "Precio mayorista",
      "is_active": true,
      "is_default": false,
      "created_at": "2026-01-10 09:00:00",
      "updated_at": "2026-01-10 09:00:00"
    }
  ],
  "label_default": "Precio público"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/price-labels/active"></div>
