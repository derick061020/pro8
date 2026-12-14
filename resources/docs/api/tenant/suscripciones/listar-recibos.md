---
title: Listar recibos
description: "Lista las órdenes pagadas con su comprobante, de la más reciente a la más antigua."
sidebar_position: 24
sidebar_label: GET Listar recibos
---

# Listar recibos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/subscriptions/receipts</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista las órdenes **pagadas** con su comprobante, de la más reciente a la más antigua.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). Los registros de suscripciones son de toda la empresa: un vendedor ve y gestiona los mismos que el administrador.

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`.

**Parámetros de la URL (query):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `has_document` | 0 / 1 | No | `1` con comprobante; `0` pagadas sin comprobante (para emitirlo con **Emitir comprobante**). |
| `customer_id / plan_id / subscription_id` | integer | No | Suscriptor, plan o suscripción. |
| `date_field` | string | No | `payment` pago (por defecto), `issue` creación o `due` vencimiento. |
| `date_from / date_to` | fecha `Y-m-d` | No | Rango de fechas (inclusive). |
| `limit / cursor` | integer / string | No | Paginación por cursor. |

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

Cada recibo tiene los mismos campos que una orden de cobro (ver **Ver orden de cobro**).

**Errores:**
- `422` si las fechas tienen otro formato o `date_to` es anterior a `date_from`.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `has_document` | query | no | `1` | Con comprobante. |
| `customer_id` | query | no | `1520` | Suscriptor. |
| `date_from` | query | sí | `2026-12-01` | Pagadas desde. |
| `date_to` | query | sí | `2026-12-31` | Pagadas hasta. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Listado

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "number": "SO-0311",
      "status": "paid",
      "status_description": "Pagado",
      "amount": 118.0,
      "currency_type_id": "PEN",
      "date_of_issue": "2026-12-14",
      "date_of_due": "2026-12-14",
      "date_of_payment": "2026-12-14 16:42:10",
      "subscription_id": 48,
      "plan_id": 3,
      "plan_name": "Plan Mensual Gold",
      "customer_id": 1520,
      "customer_name": "MARÍA FERNANDA QUISPE ROJAS",
      "customer_number": "45879632",
      "count_notification": 1,
      "date_notification": "2026-12-14 09:00:04",
      "count_rejected_payments": 0,
      "payment_url": "https://empresa.dominio/full-suscription/pending-payments/order/482913",
      "document": {
        "id": 90211,
        "document_type_id": "03",
        "number_full": "B001-4581",
        "date_of_issue": "2026-12-14",
        "total": 118.0,
        "state_type_id": "05",
        "download_pdf": "https://empresa.dominio/downloads/document/pdf/9b1c3f2e-0f7a-4c11-9a9d-7e2b61c2d0aa"
      }
    }
  ],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/subscriptions/receipts"></div>
