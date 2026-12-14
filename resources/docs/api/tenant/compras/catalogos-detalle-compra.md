---
title: Catálogos para el detalle de compra
description: "Productos (no packs, activos) y tipos de afectación IGV para el detalle de una compra."
sidebar_position: 17
sidebar_label: GET Catálogos para el detalle de compra
---

# Catálogos para el detalle de compra

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/purchases/item-tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Productos (no packs, activos) y tipos de afectación IGV para el detalle de una compra.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

**Reglas:**
- `items` trae solo una muestra de 2 productos: para buscar productos usa *Listar productos para venta (scroll)* (sección [Productos](/docs/api/tenant/productos)).

## Respuestas

### 200 — Catálogos

```json
{
  "items": [
    {
      "id": 31,
      "item_code": "50202301",
      "full_description": "P0001 - GASEOSA COCA COLA 500ML",
      "description": "GASEOSA COCA COLA 500ML",
      "currency_type_id": "PEN",
      "currency_type_symbol": "S/",
      "sale_unit_price": "2.50",
      "purchase_unit_price": "1.80",
      "unit_type_id": "NIU",
      "sale_affectation_igv_type_id": "10",
      "purchase_affectation_igv_type_id": "10",
      "has_perception": false,
      "lots_enabled": false,
      "percentage_perception": null
    }
  ],
  "affectation_igv_types": [
    {
      "id": "10",
      "active": 1,
      "exportation": 0,
      "free": 0,
      "description": "Gravado - Operación Onerosa"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/purchases/item-tables"></div>
