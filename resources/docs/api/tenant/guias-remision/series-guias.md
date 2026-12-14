---
title: Series de guías
description: "Series de guía de remisión remitente (09) y transportista (31) disponibles para el usuario."
sidebar_position: 16
sidebar_label: GET Series de guías
---

# Series de guías

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document/series-dispatch</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Series de guía de remisión remitente (`09`) y transportista (`31`) disponibles para el usuario.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Arreglo sin envoltura.

## Respuestas

### 200 — Series

```json
[
  {
    "id": 5,
    "document_type_id": "09",
    "number": "T001",
    "is_default": true,
    "establishment_id": 1
  },
  {
    "id": 6,
    "document_type_id": "31",
    "number": "V001",
    "is_default": false,
    "establishment_id": 1
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document/series-dispatch"></div>
