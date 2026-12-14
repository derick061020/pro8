---
title: Estadísticas de cobro
description: "Totales de todas las órdenes de cobro de la empresa."
sidebar_position: 25
sidebar_label: GET Estadísticas de cobro
---

# Estadísticas de cobro

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/subscriptions/receipts/statistics</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Totales de todas las órdenes de cobro de la empresa.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). Los registros de suscripciones son de toda la empresa: un vendedor ve y gestiona los mismos que el administrador.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

| Campo | Tipo | Descripción |
|---|---|---|
| `total_collected` | number | Monto cobrado (órdenes pagadas). |
| `total_paid` | integer | Órdenes pagadas. |
| `total_rejected` | integer | Órdenes rechazadas o canceladas. |
| `total_pending` | integer | Órdenes pendientes. |
| `total_expired` | integer | Órdenes vencidas sin pagar. |

**Errores:**
- `401` sin token o con un token inválido.

## Respuestas

### 200 — Estadísticas

```json
{
  "success": true,
  "data": {
    "total_collected": 28320.0,
    "total_paid": 240,
    "total_rejected": 6,
    "total_pending": 18,
    "total_expired": 4
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/subscriptions/receipts/statistics"></div>
