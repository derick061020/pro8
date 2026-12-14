---
title: Listar productos de la carta
description: "Lista los productos marcados para restaurante con código interno, con stock del almacén del establecimiento del usuario, área de preparación (area_print), insumos, combos (items_sets), modificadores y, si la empresa usa listas de precios, item_unit_types con sus precios."
sidebar_position: 8
sidebar_label: GET Listar productos de la carta
---

# Listar productos de la carta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/items</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista los productos marcados para restaurante con código interno, con stock del almacén del establecimiento del usuario, área de preparación (`area_print`), insumos, combos (`items_sets`), modificadores y, si la empresa usa listas de precios, `item_unit_types` con sus precios.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. Sin paginación: devuelve toda la carta.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `group_variations` | query | no | `1` | `1` = agrupa las variantes (talla, sabor...) dentro de su producto padre en `variations`; sin el parámetro cada variante llega como producto suelto. |

## Respuestas

### 200 — Carta

```json
{
  "success": true,
  "data": [
    {
      "id": 15,
      "unit_type_id": "NIU",
      "category_id": 3,
      "description": "LOMO SALTADO",
      "name": null,
      "second_name": null,
      "warehouse_id": null,
      "internal_id": "P0015",
      "barcode": null,
      "item_code": null,
      "item_code_gs1": null,
      "stock": 40.0,
      "stock_min": 1,
      "currency_type_id": "PEN",
      "currency_type_symbol": "S/",
      "sale_affectation_igv_type_id": "10",
      "price": "32.00",
      "calculate_quantity": false,
      "has_igv": true,
      "active": true,
      "sale_unit_price": "S/ 32.00",
      "purchase_unit_price": "S/ 0.00",
      "created_at": "2026-10-01 10:00:00",
      "updated_at": "2026-11-05 09:12:00",
      "apply_store": false,
      "apply_restaurant": true,
      "restaurant_favorite": true,
      "image_url": "https://empresa.dominio/storage/uploads/items/lomo.jpg",
      "image_url_medium": "https://empresa.dominio/storage/uploads/items/lomo_medium.jpg",
      "image_url_small": "https://empresa.dominio/storage/uploads/items/lomo_small.jpg",
      "favorite": false,
      "area_print": "COCINA-01",
      "has_supplies": true,
      "is_dish": true,
      "has_sets": false,
      "items_sets": [],
      "restaurant_stock": {
        "stock": 40,
        "available": 36
      },
      "modifiers": [],
      "parent_item_id": null,
      "variation_label": null,
      "variation_attributes": [],
      "variation_value_ids": [],
      "variations_count": 0,
      "has_variations": false,
      "variation_variables": [],
      "variations": [],
      "item_unit_types": []
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/items"></div>
