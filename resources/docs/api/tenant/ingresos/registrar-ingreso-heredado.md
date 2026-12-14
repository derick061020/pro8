---
title: Registrar ingreso (heredado)
description: "Vía recomendada"
sidebar_position: 4
sidebar_label: POST Registrar ingreso (heredado)
---

# Registrar ingreso (heredado)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/finances/income</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

**Vía recomendada:** `POST /api/incomes` (mismas reglas y campos, respuesta `201` con el ingreso completo y errores con código HTTP real: `409` por reglas de caja, `422` por validación). Este endpoint se mantiene por compatibilidad con la app móvil. `exchange_rate_sale` es opcional: sin él o con `0` se usa el tipo de cambio del día (en soles sin tipo registrado, `1`).

Registra un ingreso con su detalle y sus cobros.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `income_type_id` | integer | Sí | Tipo de ingreso (sección [Catálogos de gastos e ingresos](/docs/api/tenant/catalogos-gastos-ingresos)). |
| `income_reason_id` | integer | Sí | Motivo de ingreso (sección [Catálogos de gastos e ingresos](/docs/api/tenant/catalogos-gastos-ingresos)). |
| `customer` | string | No | Nombre de quien entrega el dinero. Por defecto `-`. |
| `date_of_issue` | date | Sí | `YYYY-MM-DD`. |
| `time_of_issue` | string | Sí | `HH:MM:SS`. |
| `currency_type_id` | string | Sí | `PEN` o `USD`. |
| `exchange_rate_sale` | numeric | No | Sin él o con `0`, el tipo de cambio del día (en soles sin tipo registrado, `1`). |
| `establishment_id` | integer | Sí | Establecimiento. |
| `total` | numeric | Sí | Total (> 0). |
| `items` | array | Sí | `[{description, total}]`. |
| `payments` | array | Sí | `[{date_of_payment, payment_method_type_id, payment_destination_id, payment, reference}]`. La suma debe ser **igual** a `total`. |

**Métodos de pago (`payment_method_type_id`)**: catálogo de la empresa. Los estándar son `01` Efectivo, `02` Tarjeta de crédito, `03` Tarjeta de débito, `04` Transferencia; cada empresa puede tener otros (Yape, Plin, depósito, etc.). Obtén la lista vigente con **GET /api/finances/tables** (`data.payment_method_types`).

**Destino (`payment_destination_id`)**: `cash` = la caja abierta del usuario autenticado, o el **id de una cuenta bancaria / billetera** (ver *5. Cuentas bancarias* o `data.payment_destinations` de **GET /api/finances/tables**).

**Respuestas:** `200` con `success: true` y `data` (`id`, `external_id`, `number`, `print_url`); `422` por validación; `200` con `success: false` si una regla de caja lo impide.

## Cuerpo

`Content-Type: application/json`

```json
{
  "income_type_id": 1,
  "income_reason_id": 1,
  "customer": "CARLOS RAMIREZ",
  "date_of_issue": "2026-11-07",
  "time_of_issue": "11:20:00",
  "currency_type_id": "PEN",
  "exchange_rate_sale": 1,
  "establishment_id": 1,
  "total": 120.0,
  "items": [
    {
      "description": "Aporte de capital",
      "total": 120.0
    }
  ],
  "payments": [
    {
      "date_of_payment": "2026-11-07",
      "payment_method_type_id": "01",
      "payment_destination_id": "cash",
      "payment": 120.0,
      "reference": null
    }
  ]
}
```

## Respuestas

### 200 — Registrado

```json
{
  "success": true,
  "data": {
    "id": 8,
    "external_id": "9b2d4e6f-1a3c-4b5d-8e7f-0a1b2c3d4e5f",
    "number": "1",
    "print_url": "https://empresa.dominio/print/income/9b2d4e6f-1a3c-4b5d-8e7f-0a1b2c3d4e5f"
  }
}
```

### 422 — Pagos no cuadran

```json
{
  "success": false,
  "message": {
    "payments": [
      "Los montos ingresados no coinciden con el monto total."
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/finances/income"></div>
