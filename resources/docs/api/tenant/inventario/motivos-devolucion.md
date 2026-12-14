---
title: Motivos de devolución
description: "Lista los motivos que acepta devolution_reason_id al registrar una devolución."
sidebar_position: 13
sidebar_label: GET Motivos de devolución
---

# Motivos de devolución

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/inventory/devolution-reasons</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista los motivos que acepta `devolution_reason_id` al registrar una devolución.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). `data` = `[{id, description}]`, sin paginación.

**Errores:**
- `401` sin token o con un token inválido.

## Respuestas

### 200 — Motivos

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "description": "Productos vencidos"
    },
    {
      "id": 2,
      "description": "Productos dañados"
    },
    {
      "id": 3,
      "description": "Productos con errores de Fábrica"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/inventory/devolution-reasons"></div>
