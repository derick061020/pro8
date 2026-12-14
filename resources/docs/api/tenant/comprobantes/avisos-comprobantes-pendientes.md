---
title: Avisos de comprobantes pendientes
description: "Cantidad de comprobantes no enviados a SUNAT y de comprobantes por regularizar (rechazados u observados que requieren corrección)."
sidebar_position: 4
sidebar_label: GET Avisos de comprobantes pendientes
---

# Avisos de comprobantes pendientes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/documents/notifications</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Cantidad de comprobantes **no enviados** a SUNAT y de comprobantes **por regularizar** (rechazados u observados que requieren corrección). Útil para mostrar alertas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

## Respuestas

### 200 — Avisos

```json
{
  "success": true,
  "data": {
    "documents_not_sent": 2,
    "documents_regularize_shipping": 0
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/documents/notifications"></div>
