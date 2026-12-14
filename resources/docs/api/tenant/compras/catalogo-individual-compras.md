---
title: Catálogo individual de compras
description: "purchase_table = suppliers (primeros 20 proveedores) o items (muestra de productos)."
sidebar_position: 18
sidebar_label: GET Catálogo individual de compras
---

# Catálogo individual de compras

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/purchases/table/{purchase_table}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

`purchase_table` = `suppliers` (primeros 20 proveedores) o `items` (muestra de productos). Otro valor devuelve `[]`.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Arreglo sin envoltura.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `purchase_table` | ruta | sí | `suppliers` |  |

## Respuestas

### 200 — suppliers

```json
[
  {
    "id": 14,
    "description": "20456789123 - DISTRIBUIDORA DEL SUR S.A.C.",
    "name": "DISTRIBUIDORA DEL SUR S.A.C.",
    "number": "20456789123",
    "identity_document_type_id": "6",
    "address": "JR. LOS ANDES 789, CUSCO",
    "email": "ventas@distsur.pe",
    "selected": false
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/purchases/table/{purchase_table}"></div>
