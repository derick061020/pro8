---
title: Catálogos de detracción
description: "Catálogos para emitir operaciones sujetas a detracción"
sidebar_position: 11
sidebar_label: GET Catálogos de detracción
---

# Catálogos de detracción

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/documents/detraction-tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogos para emitir operaciones sujetas a detracción: cuenta de detracciones de la empresa, si las operaciones `1001` y `1004` están habilitadas, tipos de bien/servicio con su porcentaje, métodos de pago de la detracción (catálogo SUNAT 59) y reglas de redondeo.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Reglas:** habilita la detracción solo si `detraction_account` no es `null` y `operation_type_active` (o `transport_operation_type_active` para `1004`) es `true`. Toma los porcentajes del catálogo, no los fijes en tu sistema. `minimum_total` es el monto mínimo de la operación (S/ 700) salvo que `allow_amount_minor` sea `true`. Si `amount_rounded_int` es `true`, el monto de la detracción se redondea a entero.

## Respuestas

### 200 — Catálogos

```json
{
  "success": true,
  "data": {
    "detraction_account": "00-000-123456",
    "operation_type_active": true,
    "detraction_types": [
      {
        "id": "037",
        "description": "Demás servicios gravados con el IGV",
        "percentage": 12.0
      },
      {
        "id": "022",
        "description": "Otros servicios empresariales",
        "percentage": 12.0
      }
    ],
    "transport_operation_type_active": false,
    "transport_detraction_types": [
      {
        "id": "027",
        "description": "Servicio de transporte de carga",
        "percentage": 4.0
      }
    ],
    "payment_methods": [
      {
        "id": "001",
        "description": "Depósito en cuenta"
      },
      {
        "id": "003",
        "description": "Transferencia de fondos"
      }
    ],
    "amount_rounded_int": false,
    "allow_amount_minor": false,
    "minimum_total": 700
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/documents/detraction-tables"></div>
