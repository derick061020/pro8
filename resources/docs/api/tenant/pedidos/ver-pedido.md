---
title: Ver pedido
description: "Devuelve el pedido con sus ítems, usuario y vendedor."
sidebar_position: 1
sidebar_label: GET Ver pedido
---

# Ver pedido

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/order-notes/{order_note_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve el pedido con sus ítems, usuario y vendedor.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

**Errores:** `404`; `403` si es de otro vendedor.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `order_note_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 58,
    "external_id": "f6a7b8c9-d0e1-4f2a-b3c4-d5e6f7a8b9c0",
    "number_full": "PD-58",
    "date_of_issue": "2026-11-07",
    "time_of_issue": "16:00:00",
    "date_of_due": "2026-11-07",
    "delivery_date": "2026-11-10",
    "state_type_id": "01",
    "state_type_description": "Registrado",
    "customer_id": 1,
    "customer": {
      "name": "CLIENTES VARIOS",
      "number": "00000000",
      "identity_document_type_id": "0"
    },
    "currency_type_id": "PEN",
    "total": 35.4,
    "user_id": 5,
    "seller_id": 5,
    "establishment_id": 1,
    "observation": "Entregar por la tarde",
    "user_name": "JUAN PEREZ",
    "seller_name": "JUAN PEREZ",
    "items": [
      {
        "id": 410,
        "item_id": 120,
        "item": {
          "id": 120,
          "item_id": 120,
          "internal_id": "P0001",
          "description": "GASEOSA 500ML",
          "unit_type_id": "NIU",
          "currency_type_id": "PEN",
          "sale_unit_price": 3.5,
          "purchase_unit_price": 2.2,
          "sale_affectation_igv_type_id": "10",
          "purchase_affectation_igv_type_id": "10",
          "is_set": false,
          "has_igv": true,
          "presentation": null
        },
        "warehouse_id": 1,
        "quantity": 3.0,
        "unit_price": 11.8,
        "total": 35.4
      }
    ]
  }
}
```

### 404 — No existe

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

### 403 — Registro de otro vendedor

```json
{
  "success": false,
  "message": "No tienes permiso para acceder a este registro."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/order-notes/{order_note_id}"></div>
