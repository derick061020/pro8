---
title: Últimos pedidos
description: "Devuelve los últimos pedidos (cantidad fija, normalmente 20), con búsqueda simple."
sidebar_position: 5
sidebar_label: GET Últimos pedidos
---

# Últimos pedidos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/order-notes/lists</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve los últimos pedidos (cantidad fija, normalmente 20), con búsqueda simple.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no | `58` | Busca por prefijo o id del pedido. |

## Respuestas

### 200 — Listado

```json
{
  "data": [
    {
      "id": 58,
      "external_id": "f6a7b8c9-d0e1-4f2a-b3c4-d5e6f7a8b9c0",
      "date_of_issue": "2026-11-07",
      "identifier": "PD-58",
      "customer_name": "CLIENTES VARIOS",
      "customer_number": "00000000",
      "currency_type_id": "PEN",
      "total": "35.40",
      "state_type_id": "01",
      "state_type_description": "Registrado",
      "seller_name": "JUAN PEREZ"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/order-notes/lists"></div>
