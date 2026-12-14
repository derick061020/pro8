---
title: Productos y afectaciones para vender
description: "Devuelve los primeros 20 productos activos (con código interno) del almacén del usuario, con precios, presentaciones y stock, además de los tipos de afectación IGV y las categorías."
sidebar_position: 12
sidebar_label: GET Productos y afectaciones para vender
---

# Productos y afectaciones para vender

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve los **primeros 20 productos activos** (con código interno) del almacén del usuario, con precios, presentaciones y stock, además de los tipos de afectación IGV y las categorías. Para buscar productos usa *Buscar productos para vender*.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Nota:** en este listado el campo `category` de cada producto contiene el nombre de la **marca**; usa *Buscar productos para vender* si necesitas la categoría real.

## Respuestas

### 200 — Datos

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 120,
        "item_id": 120,
        "name": null,
        "full_description": "P0121 - GASEOSA 500ML",
        "description": "GASEOSA 500ML",
        "currency_type_id": "PEN",
        "internal_id": "P0121",
        "item_code": "50202306",
        "currency_type_symbol": "S/",
        "sale_unit_price": "3.50",
        "purchase_unit_price": "2.200000",
        "unit_type_id": "NIU",
        "sale_affectation_igv_type_id": "10",
        "purchase_affectation_igv_type_id": "10",
        "calculate_quantity": false,
        "has_igv": true,
        "is_set": false,
        "lots": [],
        "aux_quantity": 1,
        "barcode": "7750182002363",
        "brand_id": 2,
        "brand": "INCA KOLA",
        "category_id": 1,
        "category": "INCA KOLA",
        "stock": "48.0000",
        "image": "https://empresa.dominio/logo/imagen-no-disponible.jpg",
        "warehouses": [
          {
            "warehouse_id": 1,
            "establishment_id": 1,
            "warehouse_description": "Almacén Oficina Principal",
            "stock": 48
          }
        ],
        "item_unit_types": [
          {
            "id": 7,
            "description": "Paquete x 12",
            "unit_type_id": "PK",
            "quantity_unit": "12.00",
            "price1": "39.00",
            "price2": "0.00",
            "price3": "0.00",
            "price_default": 1
          }
        ],
        "has_isc": false,
        "system_isc_type_id": null,
        "percentage_isc": "0.00",
        "favorite": false,
        "price": "3.500000",
        "IdLoteSelected": null
      }
    ],
    "affectation_types": [
      {
        "id": "10",
        "active": 1,
        "exportation": 0,
        "free": 0,
        "description": "Gravado - Operación Onerosa"
      }
    ],
    "categories": [
      {
        "id": 1,
        "name": "BEBIDAS"
      }
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document/tables"></div>
