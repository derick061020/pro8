---
title: Anular pedido
description: "Anula el pedido (estado 11) y devuelve el stock de sus ítems."
sidebar_position: 3
sidebar_label: POST Anular pedido
---

# Anular pedido

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/order-notes/{order_note_id}/void</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Anula el pedido (estado `11`) y devuelve el stock de sus ítems.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

Sin cuerpo.

**Errores (`409`):** ya está anulado; ya generó comprobantes o notas de venta vigentes. `403`; `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `order_note_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Anulado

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
    "state_type_id": "11",
    "state_type_description": "Anulado",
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
    "observation": "Entregar por la tarde"
  },
  "message": "Pedido anulado con éxito"
}
```

### 409 — Ya anulado

```json
{
  "success": false,
  "message": "El pedido está anulado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/order-notes/{order_note_id}/void"></div>
