---
title: Listar notas de preparación
description: "Lista las notas predefinidas para los pedidos (p."
sidebar_position: 13
sidebar_label: GET Listar notas de preparación
---

# Listar notas de preparación

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/notes</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista las notas predefinidas para los pedidos (p. ej. *sin cebolla*, *término medio*).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Devuelve `{records: [...]}`.

## Respuestas

### 200 — Notas

```json
{
  "records": [
    {
      "id": 1,
      "description": "Sin cebolla"
    },
    {
      "id": 2,
      "description": "Término medio"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/notes"></div>
