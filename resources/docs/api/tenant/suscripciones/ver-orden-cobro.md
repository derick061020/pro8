---
title: Ver orden de cobro
description: "Devuelve una orden de cobro con su comprobante, si lo tiene."
sidebar_position: 19
sidebar_label: GET Ver orden de cobro
---

# Ver orden de cobro

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/subscriptions/orders/{subscription_order_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve una orden de cobro con su comprobante, si lo tiene.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). Los registros de suscripciones son de toda la empresa: un vendedor ve y gestiona los mismos que el administrador.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `subscription_order_id` | integer | Sí | Id de la orden de cobro. |

| Campo | Tipo | Descripción |
|---|---|---|
| `id / number` | integer / string | Id y número correlativo de la orden (`SO-0311`). |
| `status / status_description` | string | `pending`, `paid`, `rejected`, `expired`, `canceled`. |
| `amount / currency_type_id` | number / string | Monto a cobrar. |
| `date_of_issue / date_of_due / date_of_payment` | fecha | Creación, vencimiento y pago (con hora). |
| `subscription_id / plan_id / plan_name` |  | Suscripción y plan. |
| `customer_id / customer_name / customer_number` |  | Suscriptor. |
| `count_notification / date_notification` | integer / fecha | Avisos de cobro enviados y el último. |
| `count_rejected_payments` | integer | Veces que se rechazó el pago. |
| `payment_url` | string | Enlace de pago en línea para el cliente. |
| `document` | objeto o null | Comprobante emitido `{id, document_type_id, number_full, date_of_issue, total, state_type_id, download_pdf}`. |

**Errores:**
- `404` si el registro no existe.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `subscription_order_id` | ruta | sí | `311` |  |

## Respuestas

### 200 — Orden

```json
{
  "success": true,
  "data": {
    "id": 311,
    "number": "SO-0311",
    "status": "pending",
    "status_description": "Pendiente",
    "amount": 118.0,
    "currency_type_id": "PEN",
    "date_of_issue": "2026-12-14",
    "date_of_due": "2026-12-14",
    "date_of_payment": null,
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
    "document": null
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

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/subscriptions/orders/{subscription_order_id}"></div>
