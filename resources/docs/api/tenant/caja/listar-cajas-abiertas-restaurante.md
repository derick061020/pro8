---
title: Listar cajas abiertas (restaurante)
description: "Lista todas las cajas abiertas de la empresa (de cualquier usuario), para que un mozo o cajero elija a qué caja enviar el cobro."
sidebar_position: 6
sidebar_label: GET Listar cajas abiertas (restaurante)
---

# Listar cajas abiertas (restaurante)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/cash/available-restaurant</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista todas las cajas abiertas de la empresa (de cualquier usuario), para que un mozo o cajero elija a qué caja enviar el cobro.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

Cada elemento trae `id` y `description` (referencia, fecha de apertura y usuario).

## Respuestas

### 200 — Cajas abiertas

```json
{
  "success": true,
  "message": "Cajas disponibles",
  "data": [
    {
      "id": 4,
      "description": "CAJA-0004 2026-11-07 (JUAN PEREZ)"
    },
    {
      "id": 6,
      "description": "BARRA 2026-11-07 (ANA TORRES)"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/cash/available-restaurant"></div>
