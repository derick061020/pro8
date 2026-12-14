---
title: Crear marca
description: "Registra una marca."
sidebar_position: 7
sidebar_label: POST Crear marca
---

# Crear marca

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/brands</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Registra una marca.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `name` | string | Sí | Nombre (máx. 255). Único. |

**Errores:** `422` si falta el nombre o ya existe.

## Cuerpo

`Content-Type: application/json`

```json
{
  "name": "COCA COLA"
}
```

## Respuestas

### 201 — Creada

```json
{
  "success": true,
  "data": {
    "id": 4,
    "name": "COCA COLA"
  },
  "message": "Marca registrada con éxito"
}
```

### 422 — Nombre repetido

```json
{
  "success": false,
  "message": {
    "name": [
      "nombre ya ha sido registrado."
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/brands"></div>
