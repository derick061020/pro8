---
title: Ver cuenta
description: "Devuelve una cuenta."
sidebar_position: 2
sidebar_label: GET Ver cuenta
---

# Ver cuenta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/bank-accounts/{bank_account_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve una cuenta.

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Errores:** `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `bank_account_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 3,
    "type": "bank",
    "bank_id": 2,
    "description": "BCP SOLES",
    "number": "191-12345678-0-12",
    "currency_type_id": "PEN",
    "cci": "00219100123456780122",
    "status": 1,
    "initial_balance": "0.00",
    "show_in_documents": true,
    "establishment_id": null,
    "receives_income": true,
    "allows_payments": true,
    "bank_description": "BANCO DE CREDITO DEL PERU",
    "type_description": "Cuenta bancaria"
  }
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

<div class="docs-try" data-method="get" data-path="/api/bank-accounts/{bank_account_id}"></div>
