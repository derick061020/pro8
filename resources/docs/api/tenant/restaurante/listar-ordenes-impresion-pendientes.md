---
title: Listar órdenes de impresión pendientes
description: "Devuelve las órdenes en estado 0 (pendiente), de la más antigua a la más reciente."
sidebar_position: 34
sidebar_label: GET Listar órdenes de impresión pendientes
---

# Listar órdenes de impresión pendientes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/print-orders/pending</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve las órdenes en estado `0` (pendiente), de la más antigua a la más reciente. Lo usa el servicio de impresión al reconectarse para recuperar los trabajos que no recibió en tiempo real.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Devuelve directamente un arreglo.

## Respuestas

### 200 — Pendientes

```json
[
  {
    "id": 88,
    "name_printer": "COCINA-01",
    "status": 0,
    "pdf_b64": "JVBERi0xLjcKJcfsj6IK...",
    "created_at": "2026-11-07T19:10:00.000000Z",
    "updated_at": "2026-11-07T19:10:00.000000Z"
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/print-orders/pending"></div>
