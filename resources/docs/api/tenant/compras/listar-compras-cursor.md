---
title: Listar compras con cursor
description: "Listado de compras paginado por cursor (más recientes primero)."
sidebar_position: 9
sidebar_label: GET Listar compras con cursor
---

# Listar compras con cursor

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/purchases/records-scroll</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Listado de compras paginado por cursor (más recientes primero). Un vendedor solo ve las suyas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `document_type_id` | query | no | `01` | Tipo de comprobante. |
| `state_type_id` | query | no | `01` | Estado (`01` registrado, `11` anulado). |
| `series` | query | no | `F001` | Serie exacta. |
| `number` | query | no | `4587` | Número (coincidencia parcial). |
| `supplier_id` | query | no | `1` | Proveedor. |
| `date_start` | query | no | `2026-11-01` | Desde (requiere también `date_end`). |
| `date_end` | query | no | `2026-11-30` | Hasta. |
| `total_canceled` | query | no | `0` | `1` pagadas, `0` con saldo pendiente. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Listado

```json
{
  "success": true,
  "data": [
    {
      "id": 77,
      "external_id": "c3d4e5f6-a7b8-4c9d-8e0f-1a2b3c4d5e6f",
      "document_type_id": "01",
      "document_type_description": "FACTURA ELECTRÓNICA",
      "series": "F001",
      "number": "4587",
      "number_full": "F001-4587",
      "date_of_issue": "2026-11-07",
      "date_of_due": "2026-12-07",
      "currency_type_id": "PEN",
      "total": 118.0,
      "total_canceled": false,
      "state_type_id": "01",
      "state_type_description": "Registrado",
      "supplier": {
        "id": 14,
        "name": "DISTRIBUIDORA DEL SUR S.A.C.",
        "number": "20456789123"
      },
      "user": {
        "id": 5,
        "name": "JUAN PEREZ"
      },
      "items_count": 1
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

<div class="docs-try" data-method="get" data-path="/api/purchases/records-scroll"></div>
