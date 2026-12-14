---
title: Métodos de pago y destinos
description: "Métodos de pago (codigo_metodo_pago de pagos[]) y destinos del dinero (codigo_destino_pago)"
sidebar_position: 15
sidebar_label: GET Métodos de pago y destinos
---

# Métodos de pago y destinos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document/paymentmethod</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Métodos de pago (`codigo_metodo_pago` de `pagos[]`) y destinos del dinero (`codigo_destino_pago`): cuentas bancarias visibles en la sucursal del usuario y, si tiene caja abierta, la caja (`id: "cash"`).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Objeto `{payment_method_type: [...], payment_destinations: [...]}`.

## Respuestas

### 200 — Catálogos

```json
{
  "payment_method_type": [
    {
      "id": "01",
      "description": "Efectivo",
      "has_card": false,
      "charge": null,
      "number_days": null,
      "is_credit": false,
      "is_cash": true
    },
    {
      "id": "05",
      "description": "Tarjeta de crédito",
      "has_card": true,
      "charge": null,
      "number_days": null,
      "is_credit": false,
      "is_cash": false
    },
    {
      "id": "09",
      "description": "Crédito",
      "has_card": false,
      "charge": null,
      "number_days": null,
      "is_credit": true,
      "is_cash": false
    }
  ],
  "payment_destinations": [
    {
      "id": 3,
      "cash_id": null,
      "type": "bank",
      "type_label": "Cuenta bancaria",
      "reconciles_with": null,
      "logo_url": null,
      "receives_income": true,
      "allows_payments": true,
      "currency_type_id": "PEN",
      "establishment_id": null,
      "description": "BCP - PEN - CUENTA CORRIENTE"
    },
    {
      "id": "cash",
      "cash_id": 41,
      "description": "CAJA GENERAL - CAJA 01"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document/paymentmethod"></div>
