---
title: Todos los consignados
description: "Lista completa de consignados, sin paginar."
sidebar_position: 2
sidebar_label: GET Todos los consignados
---

# Todos los consignados

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/consigneds/data</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista completa de consignados, sin paginar.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

## Respuestas

### 200 — Consignados

```json
{
  "success": true,
  "data": [
    {
      "id": 3,
      "identity_document_type_id": "1",
      "number": "45678912",
      "name": "ROSA HUAMAN TORRES",
      "telephone": "987111222",
      "created_at": "2026-11-07 10:15:00",
      "updated_at": "2026-11-07 10:15:00"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/consigneds/data"></div>
