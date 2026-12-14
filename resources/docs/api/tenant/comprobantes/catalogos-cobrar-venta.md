---
title: Catálogos para cobrar una venta
description: "Todo lo necesario para la cabecera y el cobro de una venta"
sidebar_position: 9
sidebar_label: GET Catálogos para cobrar una venta
---

# Catálogos para cobrar una venta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/documents/tables-sale-payment</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Todo lo necesario para la cabecera y el cobro de una venta: series de venta del establecimiento del usuario, condiciones de pago, métodos de pago, destinos del dinero (cuentas bancarias de la sucursal y la caja abierta del usuario como `cash`), los primeros clientes y los términos y condiciones configurados.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

Si el usuario no tiene caja abierta, `payment_destinations` no incluye `cash` y los cobros en efectivo serán rechazados.

## Respuestas

### 200 — Catálogos

```json
{
  "series": [
    {
      "id": 1,
      "document_type_id": "01",
      "number": "F001",
      "is_default": true,
      "establishment_id": 1
    },
    {
      "id": 2,
      "document_type_id": "03",
      "number": "B001",
      "is_default": true,
      "establishment_id": 1
    }
  ],
  "payment_conditions": [
    {
      "id": "01",
      "name": "Contado"
    },
    {
      "id": "02",
      "name": "Crédito"
    }
  ],
  "payment_method_types": [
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
  ],
  "customers": [
    {
      "id": 1,
      "description": "20501973522 - EMPRESA XYZ S.A.C.",
      "name": "EMPRESA XYZ S.A.C.",
      "number": "20501973522",
      "identity_document_type_id": "6",
      "identity_document_type_code": "6",
      "identity_document_type_description": "RUC",
      "address": "Av. 2 de Mayo 123, Lima",
      "telephone": "014271148",
      "country_id": "PE",
      "district_id": "150101",
      "email": "facturacion@xyz.com.pe",
      "selected": false,
      "addresses": [
        {
          "id": 4,
          "location_id": [
            "15",
            "1501",
            "150101"
          ],
          "address": "Jr. Ica 450, Lima",
          "code": "0001",
          "has_consigned": false
        }
      ],
      "enabled": true,
      "location_id": [
        "15",
        "1501",
        "150101"
      ]
    }
  ],
  "terms_condition": null
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/documents/tables-sale-payment"></div>
