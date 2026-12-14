---
title: Catálogos para registrar pagos de comprobantes
description: "Devuelve los métodos de pago, los destinos posibles (cuentas del establecimiento y la caja abierta del usuario, con id = cash) y los permisos de pago del usuario."
sidebar_position: 1
sidebar_label: GET Catálogos para registrar pagos de comprobantes
---

# Catálogos para registrar pagos de comprobantes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document-payments/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve los métodos de pago, los destinos posibles (cuentas del establecimiento y la caja abierta del usuario, con `id` = `cash`) y los permisos de pago del usuario.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

`permissions.create_payment` / `permissions.delete_payment` indican si el usuario tiene habilitado registrar / eliminar pagos (para mostrar u ocultar opciones).

## Respuestas

### 200 — Catálogos

```json
{
  "payment_method_types": [
    {
      "id": "01",
      "description": "Efectivo"
    },
    {
      "id": "04",
      "description": "Transferencia"
    },
    {
      "id": "12",
      "description": "Yape"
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
      "description": "BCP - PEN - YAPE EMPRESA"
    },
    {
      "id": "cash",
      "cash_id": 4,
      "description": "CAJA GENERAL - CAJA-0004"
    }
  ],
  "permissions": {
    "create_payment": true,
    "delete_payment": false
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document-payments/tables"></div>
