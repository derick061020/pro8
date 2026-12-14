---
title: Catálogo individual de comprobantes
description: "Devuelve un catálogo por nombre."
sidebar_position: 10
sidebar_label: GET Catálogo individual de comprobantes
---

# Catálogo individual de comprobantes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/documents/table/{table_name}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve un catálogo por nombre. Único valor soportado: `document_types` (tipos de comprobante de venta). Cualquier otro nombre devuelve `[]`.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Arreglo sin envoltura.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `table_name` | ruta | sí | `document_types` |  |

## Respuestas

### 200 — Tipos de comprobante

```json
[
  {
    "id": "01",
    "description": "FACTURA ELECTRÓNICA"
  },
  {
    "id": "03",
    "description": "BOLETA DE VENTA ELECTRÓNICA"
  },
  {
    "id": "80",
    "description": "NOTA DE VENTA"
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/documents/table/{table_name}"></div>
