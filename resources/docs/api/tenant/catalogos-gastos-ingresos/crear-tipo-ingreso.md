---
title: Crear tipo de ingreso
description: "Registra un tipo de ingreso."
sidebar_position: 23
sidebar_label: POST Crear tipo de ingreso
---

# Crear tipo de ingreso

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/income-types</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Registra un tipo de ingreso.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `description` | string | Sí | Descripción (máx. 255). |

**Errores:** `422` si falta un campo obligatorio o no cumple el formato.

## Cuerpo

`Content-Type: application/json`

```json
{
  "description": "Préstamo recibido"
}
```

## Respuestas

### 201 — Creado

```json
{
  "success": true,
  "data": {
    "id": 1,
    "description": "Otros ingresos"
  },
  "message": "Tipo de ingreso registrado con éxito"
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

<div class="docs-try" data-method="post" data-path="/api/income-types"></div>
