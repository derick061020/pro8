---
title: Catálogos de finanzas
description: "Devuelve en una sola llamada todo lo necesario para registrar gastos, ingresos y pagos."
sidebar_position: 26
sidebar_label: GET Catálogos de finanzas
---

# Catálogos de finanzas

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/finances/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve en una sola llamada todo lo necesario para registrar gastos, ingresos y pagos.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

`data` contiene: `income_types`, `income_reasons`, `expense_types`, `expense_reasons`, `expense_method_types` (con `has_card`), `payment_method_types` (métodos de pago de la empresa), `payment_destinations` (cuentas disponibles para el establecimiento y la caja abierta del usuario, con `id` = `cash` para la caja), `currency_types`, `open_cash` (caja abierta del usuario o `null`), `expense_number_optional_type_id` (tipo de gasto que no exige número) e `instance_types` (orígenes de movimientos).

## Respuestas

### 200 — Catálogos

```json
{
  "success": true,
  "data": {
    "income_types": [
      {
        "id": 1,
        "description": "Otros ingresos"
      }
    ],
    "income_reasons": [
      {
        "id": 1,
        "description": "Aporte de socio"
      }
    ],
    "expense_types": [
      {
        "id": 1,
        "description": "FACTURA"
      },
      {
        "id": 4,
        "description": "Otros"
      }
    ],
    "expense_reasons": [
      {
        "id": 2,
        "description": "Servicios"
      }
    ],
    "expense_method_types": [
      {
        "id": 1,
        "description": "CAJA GENERAL",
        "has_card": false
      }
    ],
    "payment_method_types": [
      {
        "id": "01",
        "description": "Efectivo"
      },
      {
        "id": "04",
        "description": "Transferencia"
      }
    ],
    "payment_destinations": [
      {
        "id": 3,
        "description": "BCP SOLES"
      },
      {
        "id": "cash",
        "description": "CAJA GENERAL - JUAN PEREZ"
      }
    ],
    "currency_types": [
      {
        "id": "PEN",
        "description": "Soles",
        "symbol": "S/"
      },
      {
        "id": "USD",
        "description": "Dólares Americanos",
        "symbol": "$"
      }
    ],
    "open_cash": {
      "id": 4,
      "reference_number": "CAJA-0004",
      "date_opening": "2026-11-07"
    },
    "expense_number_optional_type_id": 4,
    "instance_types": [
      {
        "id": "income",
        "description": "Ingreso",
        "type_movement": "input"
      },
      {
        "id": "expense",
        "description": "Gasto",
        "type_movement": "output"
      }
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/finances/tables"></div>
