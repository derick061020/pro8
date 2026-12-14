---
title: Crear método de gasto
description: "Registra un método de gasto."
sidebar_position: 13
sidebar_label: POST Crear método de gasto
---

# Crear método de gasto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/expense-method-types</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Registra un método de gasto.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `description` | string | Sí | Descripción (máx. 255). |
| `has_card` | boolean | No | `true` si el método es con tarjeta. |

**Errores:** `422` si falta un campo obligatorio o no cumple el formato.

## Cuerpo

`Content-Type: application/json`

```json
{
  "description": "TRANSFERENCIA BANCARIA",
  "has_card": false
}
```

## Respuestas

### 201 — Creado

```json
{
  "success": true,
  "data": {
    "id": 1,
    "description": "CAJA GENERAL",
    "has_card": false
  },
  "message": "Método de gasto registrado con éxito"
}
```

### 422 — Validación

```json
{
  "success": false,
  "message": {
    "description": [
      "El campo description es obligatorio."
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/expense-method-types"></div>
