---
title: Listar mozos
description: "Lista los usuarios con rol de mozo (id y nombre), por ejemplo para asignar el mozo de una mesa."
sidebar_position: 5
sidebar_label: GET Listar mozos
---

# Listar mozos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/waiters</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista los usuarios con rol de mozo (id y nombre), por ejemplo para asignar el mozo de una mesa.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{data: ...}` sin campo `success`.

## Respuestas

### 200 — Mozos

```json
{
  "data": [
    {
      "id": 7,
      "name": "CARLOS RAMOS"
    },
    {
      "id": 8,
      "name": "LUCIA PAZ"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/waiters"></div>
