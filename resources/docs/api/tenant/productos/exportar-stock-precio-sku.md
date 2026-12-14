---
title: Exportar stock y precio por SKU
description: "Lista todos los productos con código interno con su stock total y precio de venta con IGV, pensado para sincronizar tiendas externas."
sidebar_position: 18
sidebar_label: GET Exportar stock y precio por SKU
---

# Exportar stock y precio por SKU

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/items/export/stock</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista **todos** los productos con código interno con su stock total y precio de venta con IGV, pensado para sincronizar tiendas externas. `sku` = código interno.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Arreglo sin envoltura ni paginación.

**Reglas:**
- Puede ser una respuesta grande: no la consultes con alta frecuencia.

## Respuestas

### 200 — Stock

```json
[
  {
    "sku": "P0001",
    "stock": 120,
    "price": "2.50"
  },
  {
    "sku": "P0002",
    "stock": 0,
    "price": "35.00"
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/items/export/stock"></div>
