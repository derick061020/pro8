---
title: Crear motivo de ingreso
description: "Registra un motivo de ingreso."
sidebar_position: 18
sidebar_label: POST Crear motivo de ingreso
---

# Crear motivo de ingreso

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/income-reasons</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Registra un motivo de ingreso.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `description` | string | Sí | Descripción (máx. 255). |

**Errores:** `422` si falta un campo obligatorio o no cumple el formato.

## Cuerpo

`Content-Type: application/json`

```json
{
  "description": "Aporte de socio"
}
```

## Respuestas

### 201 — Creado

```json
{
  "success": true,
  "data": {
    "id": 1,
    "description": "Aporte de socio"
  },
  "message": "Motivo de ingreso registrado con éxito"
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

<div class="docs-try" data-method="post" data-path="/api/income-reasons"></div>
