---
title: Listar cotizaciones con cursor
description: "Listado de cotizaciones paginado por cursor (más recientes primero)."
sidebar_position: 6
sidebar_label: GET Listar cotizaciones con cursor
---

# Listar cotizaciones con cursor

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/quotations/records-scroll</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Listado de cotizaciones paginado por cursor (más recientes primero).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `state_type_id` | query | no | `01` | Filtra por estado. |
| `changed` | query | no | `0` | `1` cotizaciones ya convertidas en venta, `0` sin convertir. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Listado

```json
{
  "success": true,
  "data": [
    {
      "id": 33,
      "number_full": "COT-33",
      "external_id": "e5f6a7b8-c9d0-4e1f-a2b3-c4d5e6f7a8b9",
      "date_of_issue": "2026-11-07",
      "total": 23.6,
      "currency_type_id": "PEN",
      "state_type_id": "01",
      "state_type_description": "Registrado",
      "changed": false,
      "customer": {
        "id": 1,
        "name": "CLIENTES VARIOS",
        "number": "00000000"
      },
      "user": {
        "id": 5,
        "name": "JUAN PEREZ"
      },
      "seller": {
        "id": 5,
        "name": "JUAN PEREZ"
      },
      "items_count": 1,
      "has_documents": false,
      "can_generate_document": true
    }
  ],
  "pagination": {
    "next_cursor": "eyJpZCI6MTUsIl9wb2ludHNUb05leHRJdGVtcyI6dHJ1ZX0",
    "has_more": true
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/quotations/records-scroll"></div>
