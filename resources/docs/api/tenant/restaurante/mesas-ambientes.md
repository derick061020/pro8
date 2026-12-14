---
title: Mesas y ambientes
description: "Devuelve todas las mesas con su pedido, total, mozo, grupo, estado de pago y tiempo de apertura, la configuración de los 4 ambientes clásicos y la lista de ambientes activos (environments)."
sidebar_position: 14
sidebar_label: GET Mesas y ambientes
---

# Mesas y ambientes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/tablesAndEnv</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve todas las mesas con su pedido, total, mozo, grupo, estado de pago y tiempo de apertura, la configuración de los 4 ambientes clásicos y la lista de ambientes activos (`environments`). Es la pantalla principal de la app de mozos.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

`quantityOrders` = cantidad de productos pedidos; `timeOpening` = tiempo transcurrido desde que se abrió la mesa; `is_main_table` = mesa principal de su grupo.

## Respuestas

### 200 — Mesas

```json
{
  "tables": [
    {
      "id": 7,
      "status": "notavailable",
      "products": [
        {
          "id": 15,
          "name": "LOMO SALTADO",
          "quantity": 2,
          "price": 32.0,
          "note": "sin cebolla"
        }
      ],
      "total": 64.0,
      "personas": 2,
      "cliente": null,
      "label": "M7",
      "shape": "CUADRADO",
      "environment": "Salón",
      "waiter": "CARLOS RAMOS",
      "comentarios": null,
      "open": false,
      "close": false,
      "group_id": null,
      "is_main_table": false,
      "is_active": true,
      "original_environment": null,
      "quantityOrders": 2,
      "timeOpening": "00:35",
      "order_status": "pending",
      "is_paid": false,
      "delivery": null,
      "opening_token": 1762536000
    }
  ],
  "enabled_environment_1": {
    "active": true,
    "tablesQuantity": 12,
    "name": "Salón"
  },
  "enabled_environment_2": {
    "active": true,
    "tablesQuantity": 6,
    "name": "Terraza"
  },
  "enabled_environment_3": {
    "active": false,
    "tablesQuantity": 0,
    "name": "Delivery"
  },
  "enabled_environment_4": {
    "active": false,
    "tablesQuantity": 0,
    "name": "Para Llevar"
  },
  "environments": [
    {
      "id": 1,
      "name": "Salón",
      "active": true,
      "is_delivery": false,
      "is_takeaway": false
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/tablesAndEnv"></div>
