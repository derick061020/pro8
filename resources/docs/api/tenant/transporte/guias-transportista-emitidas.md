---
title: Guías transportista emitidas
description: "Lista paginada (por página, no por cursor) de guías de remisión transportista (tipo 31), más recientes primero."
sidebar_position: 16
sidebar_label: GET Guías transportista emitidas
---

# Guías transportista emitidas

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/dispatch-carrier/records</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista paginada (por página, no por cursor) de guías de remisión transportista (tipo `31`), más recientes primero.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no | `V001` | Texto a buscar en serie o número. |
| `page` | query | no | `1` | Número de página. |

## Respuestas

### 200 — Guías

```json
{
  "data": [
    {
      "id": 90,
      "external_id": "a7b8c9d0-e1f2-4a3b-c4d5-e6f7a8b9c0d1",
      "date_of_issue": "2026-11-07",
      "number": "V001-12",
      "customer_name": "COMERCIAL NORTE E.I.R.L.",
      "customer_number": "20601234567",
      "date_of_shipping": "2026-11-08",
      "state_type_id": "05",
      "state_type_description": "Aceptado",
      "has_xml": true,
      "has_pdf": true,
      "has_cdr": true
    }
  ],
  "links": {
    "first": "https://empresa.dominio/api/dispatch-carrier/records?page=1",
    "last": "https://empresa.dominio/api/dispatch-carrier/records?page=1",
    "prev": null,
    "next": null
  },
  "meta": {
    "current_page": 1,
    "last_page": 1,
    "per_page": 20,
    "total": 1
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/dispatch-carrier/records"></div>
