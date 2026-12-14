---
title: Catálogos de pedidos
description: "Endpoint de compatibilidad"
sidebar_position: 6
sidebar_label: GET Catálogos de pedidos
---

# Catálogos de pedidos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/order-notes/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Endpoint de compatibilidad: actualmente devuelve `series` vacío.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Respuestas

### 200 — Catálogos

```json
{
  "series": []
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/order-notes/tables"></div>
