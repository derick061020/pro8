---
title: Últimas notas de venta
description: "Devuelve las últimas notas de venta (cantidad fija, normalmente 20), con búsqueda simple por serie o número."
sidebar_position: 7
sidebar_label: GET Últimas notas de venta
---

# Últimas notas de venta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/sale-note/lists</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve las últimas notas de venta (cantidad fija, normalmente 20), con búsqueda simple por serie o número.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no | `NV01` | Texto a buscar en serie o número. |

## Respuestas

### 200 — Listado

```json
{
  "data": [
    {
      "id": 140,
      "date_of_issue": "2026-11-07",
      "full_number": "NV01-140",
      "customer_name": "CLIENTES VARIOS",
      "customer_number": "00000000",
      "currency_type_id": "PEN",
      "total": "7.00",
      "state_type_id": "01",
      "state_type_description": "Registrado",
      "total_canceled": true,
      "total_paid": "7.00",
      "total_pending_paid": "0.00"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/sale-note/lists"></div>
