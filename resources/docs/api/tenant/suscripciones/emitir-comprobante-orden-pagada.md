---
title: Emitir comprobante de una orden pagada
description: "Emite el comprobante de una orden pagada que quedó sin comprobante (p."
sidebar_position: 26
sidebar_label: POST Emitir comprobante de una orden pagada
---

# Emitir comprobante de una orden pagada

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/subscriptions/receipts/{subscription_order_id}/generate-document</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Emite el comprobante de una orden **pagada que quedó sin comprobante** (p. ej. pagada en línea desde el enlace de pago).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). Los registros de suscripciones son de toda la empresa: un vendedor ve y gestiona los mismos que el administrador.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). `data` es la orden con su `document`.

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `subscription_order_id` | integer | Sí | Id de la orden de cobro. |

**Reglas:**
- Mismo comprobante y mismo cobro que **Marcar orden como pagada**: boleta o factura según el cliente, cobro en efectivo en la caja abierta del usuario.
- Si no se puede emitir, responde `409` con el motivo y la orden no cambia.

**Errores:**
- `404` si el registro no existe.
- `409` si la orden no está pagada, ya tiene comprobante o no se pudo emitir.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `subscription_order_id` | ruta | sí | `311` |  |

## Respuestas

### 200 — Emitido

```json
{
  "success": true,
  "data": {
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
  },
  "message": "Comprobante emitido. Comprobante: La Boleta numero B001-4581, ha sido aceptada"
}
```

### 409 — Ya tiene

```json
{
  "success": false,
  "message": "La orden ya tiene comprobante."
}
```

### 409 — No pagada

```json
{
  "success": false,
  "message": "Solo se emite el comprobante de una orden pagada: márcala como pagada."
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

<div class="docs-try" data-method="post" data-path="/api/subscriptions/receipts/{subscription_order_id}/generate-document"></div>
