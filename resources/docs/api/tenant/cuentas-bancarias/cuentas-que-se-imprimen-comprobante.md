---
title: Cuentas que se imprimen en el comprobante
description: "Devuelve las cuentas que aparecen impresas en el PDF de los comprobantes del establecimiento del usuario autenticado (cuentas marcadas para mostrarse en documentos y, si la empresa lo configuró así, solo las de ese establecimiento)."
sidebar_position: 7
sidebar_label: GET Cuentas que se imprimen en el comprobante
---

# Cuentas que se imprimen en el comprobante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/bank-accounts/for-pdf</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve las cuentas que aparecen impresas en el PDF de los comprobantes del establecimiento del usuario autenticado (cuentas marcadas para mostrarse en documentos y, si la empresa lo configuró así, solo las de ese establecimiento). Útil para imprimir tickets propios con las mismas cuentas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. Sin paginación.

## Respuestas

### 200 — Cuentas

```json
{
  "success": true,
  "data": [
    {
      "id": 3,
      "bank_id": 2,
      "bank_description": "BANCO DE CREDITO DEL PERU",
      "description": "BCP SOLES",
      "number": "191-12345678-0-12",
      "cci": "00219100123456780122",
      "currency_type_id": "PEN",
      "currency_type_description": "Soles",
      "status": 1,
      "initial_balance": 0.0,
      "show_in_documents": true,
      "establishment_id": null,
      "establishment_description": null
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/bank-accounts/for-pdf"></div>
