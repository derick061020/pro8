---
title: Listar productos para venta (scroll)
description: "Igual que Listar productos para venta pero con paginación por cursor (orden por id)."
sidebar_position: 7
sidebar_label: GET Listar productos para venta (scroll)
---

# Listar productos para venta (scroll)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/items/records-scroll</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Igual que *Listar productos para venta* pero con **paginación por cursor** (orden por id). Recomendado para catálogos grandes.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`. Sin el campo `success`: devuelve `{data[], pagination: {next_cursor, has_more}}`.

**Reglas:**
- Solo productos activos y con código interno.
- Los servicios (`ZZ`) se excluyen salvo que la empresa los muestre en el punto de venta.
- `stock` es del almacén indicado; `warehouses` trae el stock en cada almacén. En un pack (`is_set`) es la cantidad que se puede armar.
- `limit` máximo 100 (por defecto 20).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no |  | Texto a buscar: todas las palabras en el nombre, o coincidencia parcial del código interno. |
| `search_by_barcode` | query | no | `1` | `1` para buscar el código de barras exacto enviado en `input` (devuelve como máximo 1). |
| `category_id` | query | no | `1` | Filtra por categoría. |
| `favorite` | query | no | `1` | `1` solo favoritos. |
| `warehouse_id` | query | no | `1` | Almacén para calcular `stock` (por defecto el del establecimiento del usuario). |
| `stock_filter` | query | no | `positive` | Filtra por stock en el almacén: `all`, `positive`, `negative`, `zero`, `min_alert` (≤ mínimo) o `safe` (> mínimo). |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Página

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
  "pagination": {
    "next_cursor": "eyJpZCI6MzEsIl9wb2ludHNUb05leHRJdGVtcyI6dHJ1ZX0",
    "has_more": true
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/items/records-scroll"></div>
