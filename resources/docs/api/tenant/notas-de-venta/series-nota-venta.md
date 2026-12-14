---
title: Series de nota de venta
description: "Series de tipo 80 del establecimiento del usuario."
sidebar_position: 9
sidebar_label: GET Series de nota de venta
---

# Series de nota de venta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/sale-note/series</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Series de tipo `80` del establecimiento del usuario. Usa su `id` como `series_id` al emitir.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Respuestas

### 200 — Series

```json
[
  {
    "id": 5,
    "document_type_id": "80",
    "number": "NV01",
    "is_default": true,
    "establishment_id": 1
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/sale-note/series"></div>
