---
title: Ver cotización
description: "Devuelve la cotización con cliente, totales, ítems y términos."
sidebar_position: 8
sidebar_label: GET Ver cotización
---

# Ver cotización

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/quotation/find/{quotation_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve la cotización con cliente, totales, ítems y términos. Un vendedor solo accede a las suyas (`404` si no).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `quotation_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Cotización

```json
{
  "data": {
    "prefix": "COT",
    "number": 33,
    "date_of_issue": "2026-11-07",
    "date_of_due": "2026-11-14",
    "currency_type_id": "PEN",
    "customer_name": "CLIENTES VARIOS",
    "customer_number": "00000000",
    "total_taxed": 20.0,
    "total_igv": 3.6,
    "total": 23.6,
    "items": [
      {
        "description": "GASEOSA 500ML",
        "quantity": 2,
        "unit_price": 11.8,
        "total": 23.6
      }
    ],
    "description": "Precios válidos por 7 días"
  }
}
```

### 404 — No encontrada

```json
{
  "success": false,
  "message": "No se encontró la cotización solicitada."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/quotation/find/{quotation_id}"></div>
