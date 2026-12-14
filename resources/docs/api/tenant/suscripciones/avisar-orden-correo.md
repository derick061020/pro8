---
title: Avisar orden por correo
description: "Envía al cliente por correo el aviso de cobro (mensaje configurado por la empresa) con el enlace de pago en línea."
sidebar_position: 22
sidebar_label: POST Avisar orden por correo
---

# Avisar orden por correo

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/subscriptions/orders/{subscription_order_id}/notify</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Envía al cliente por correo el aviso de cobro (mensaje configurado por la empresa) con el enlace de pago en línea.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). Los registros de suscripciones son de toda la empresa: un vendedor ve y gestiona los mismos que el administrador.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `subscription_order_id` | integer | Sí | Id de la orden de cobro. |

**Reglas:**
- Suma uno a `count_notification` y guarda `date_notification`.

**Errores:**
- `404` si el registro no existe.
- `409` si la orden está pagada o cancelada, o el cliente no tiene correo.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `subscription_order_id` | ruta | sí | `311` |  |

## Respuestas

### 200 — Enviado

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
    "count_notification": 2,
    "date_notification": "2026-12-14 09:00:04",
    "count_rejected_payments": 0,
    "payment_url": "https://empresa.dominio/full-suscription/pending-payments/order/482913",
    "document": null
  },
  "message": "Notificación enviada"
}
```

### 409 — Sin correo

```json
{
  "success": false,
  "message": "El cliente no tiene correo registrado."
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

<div class="docs-try" data-method="post" data-path="/api/subscriptions/orders/{subscription_order_id}/notify"></div>
