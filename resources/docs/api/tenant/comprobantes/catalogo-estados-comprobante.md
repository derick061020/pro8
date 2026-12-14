---
title: Catálogo de estados de comprobante
description: "Lista de estados de comprobante (para filtros), con la opción adicional all (Todos)."
sidebar_position: 7
sidebar_label: GET Catálogo de estados de comprobante
---

# Catálogo de estados de comprobante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/documents/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista de estados de comprobante (para filtros), con la opción adicional `all` (*Todos*).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Objeto `{state_types: [...]}`.

Estados (`state_type_id`): `01` registrado, `03` enviado, `05` aceptado, `07` observado, `09` rechazado, `11` anulado, `13` por anular.

## Respuestas

### 200 — Estados

```json
{
  "state_types": [
    {
      "id": "01",
      "description": "Registrado"
    },
    {
      "id": "03",
      "description": "Enviado"
    },
    {
      "id": "05",
      "description": "Aceptado"
    },
    {
      "id": "07",
      "description": "Observado"
    },
    {
      "id": "09",
      "description": "Rechazado"
    },
    {
      "id": "11",
      "description": "Anulado"
    },
    {
      "id": "13",
      "description": "Por anular"
    },
    {
      "id": "all",
      "description": "Todos"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/documents/tables"></div>
