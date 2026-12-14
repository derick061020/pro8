---
title: Series de comprobantes y guías del usuario
description: "Devuelve las series de factura (01), boleta (03) y guías (09, 31) del establecimiento del usuario autenticado."
sidebar_position: 7
sidebar_label: GET Series de comprobantes y guías del usuario
---

# Series de comprobantes y guías del usuario

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document/series</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve las series de **factura (`01`), boleta (`03`) y guías (`09`, `31`) del establecimiento del usuario autenticado**. (Las series de nota de venta se obtienen con **GET /api/sale-note/series**.)

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Respuesta: arreglo (sin envoltorio `success`) de `{id, document_type_id, number, is_default, establishment_id}`.

## Respuestas

### 200 — Series

```json
[
  {
    "id": 1,
    "document_type_id": "01",
    "number": "F001",
    "is_default": true,
    "establishment_id": 1
  },
  {
    "id": 2,
    "document_type_id": "03",
    "number": "B001",
    "is_default": true,
    "establishment_id": 1
  },
  {
    "id": 7,
    "document_type_id": "09",
    "number": "T001",
    "is_default": false,
    "establishment_id": 1
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document/series"></div>
