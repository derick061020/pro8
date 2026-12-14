---
title: Listar productos para venta (paginado)
description: "Lista paginada (20 por página) de productos para el punto de venta"
sidebar_position: 6
sidebar_label: GET Listar productos para venta (paginado)
---

# Listar productos para venta (paginado)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/items/records-sale</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista paginada (20 por página) de productos para el punto de venta: precios por presentación y etiqueta de precio, stock y almacenes.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** listado **paginado por página** `{data[], links: {first, last, prev, next}, meta: {current_page, last_page, per_page, total, ...}}`. Usa el query param `page` para avanzar.

**Reglas:**
- Solo productos activos y con código interno.
- Los servicios (`ZZ`) se excluyen salvo que la empresa los muestre en el punto de venta.
- `stock` es del almacén indicado; `warehouses` trae el stock en cada almacén. En un pack (`is_set`) es la cantidad que se puede armar.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no |  | Texto a buscar: todas las palabras en el nombre, o coincidencia parcial del código interno. |
| `search_by_barcode` | query | no | `1` | `1` para buscar el código de barras exacto enviado en `input` (devuelve como máximo 1). |
| `category_id` | query | no | `1` | Filtra por categoría. |
| `favorite` | query | no | `1` | `1` solo favoritos. |
| `warehouse_id` | query | no | `1` | Almacén para calcular `stock` (por defecto el del establecimiento del usuario). |
| `stock_filter` | query | no | `positive` | Filtra por stock en el almacén: `all`, `positive`, `negative`, `zero`, `min_alert` (≤ mínimo) o `safe` (> mínimo). |
| `page` | query | no | `1` | Número de página. |

## Respuestas

### 200 — Productos

```json
{
  "data": [
    {
      "id": 31,
      "item_id": 31,
      "name": "GASEOSA COCA COLA 500ML",
      "full_description": "P0001 - GASEOSA COCA COLA 500ML",
      "description": "GASEOSA COCA COLA 500ML",
      "currency_type_id": "PEN",
      "internal_id": "P0001",
      "item_code": "50202301",
      "barcode": "7751271001234",
      "currency_type_symbol": "S/",
      "sale_unit_price": "2.50",
      "purchase_unit_price": "1.80",
      "unit_type_id": "NIU",
      "sale_affectation_igv_type_id": "10",
      "has_igv": true,
      "purchase_has_igv": true,
      "purchase_affectation_igv_type_id": "10",
      "percentage_of_profit": 0,
      "favorite": 0,
      "quantity": 0,
      "item_unit_types": [
        {
          "id": 5,
          "description": "Paquete x 12",
          "item_id": 31,
          "unit_type_id": "PK",
          "unit_type_label": "PK",
          "quantity_unit": "12.00",
          "price_default": 1,
          "barcode": null,
          "prices": [
            {
              "id": 9,
              "price_label_id": 1,
              "position": 1,
              "quantity_unit": "12.00",
              "label": "Precio público",
              "price": "28.00",
              "is_active": true
            }
          ]
        }
      ],
      "stock": 120,
      "stock_min": 10,
      "lots_enabled": false,
      "series_enabled": false,
      "image_url": "https://empresa.dominio/storage/uploads/items/gaseosa-coca-cola-500ml-31.jpg",
      "brand_id": 4,
      "category_id": 7,
      "is_set": false,
      "warehouses": [
        {
          "warehouse_id": 1,
          "establishment_id": 1,
          "warehouse_description": "Almacén Oficina Principal",
          "stock": 120
        }
      ]
    }
  ],
  "links": {
    "first": "https://empresa.dominio/api/items/records-sale?page=1",
    "last": "https://empresa.dominio/api/items/records-sale?page=1",
    "prev": null,
    "next": null
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "path": "https://empresa.dominio/api/items/records-sale",
    "per_page": 20,
    "to": 1,
    "total": 1
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/items/records-sale"></div>
