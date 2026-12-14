---
title: Consignados de un cliente
description: "Consignados asociados a las direcciones de un cliente."
sidebar_position: 6
sidebar_label: GET Consignados de un cliente
---

# Consignados de un cliente

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/consigneds/search_by_customer/{customer_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Consignados asociados a las direcciones de un cliente.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. Los registros vienen en `consigneds`, no en `data`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `customer_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Consignados

```json
{
  "success": true,
  "consigneds": [
    {
      "id": 3,
      "description": "45678912 - ROSA HUAMAN TORRES",
      "name": "ROSA HUAMAN TORRES",
      "number": "45678912",
      "identity_document_type_id": "1"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/consigneds/search_by_customer/{customer_id}"></div>
