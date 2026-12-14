---
title: Editar marca
description: "Cambia el nombre."
sidebar_position: 8
sidebar_label: PUT Editar marca
---

# Editar marca

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/brands/{brand_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Cambia el nombre. Acepta `PUT` o `PATCH`.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `name` | string | Sí | Nombre (máx. 255). Único. |

**Errores:** `422` si el nombre ya existe; `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `brand_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "name": "COCA COLA COMPANY"
}
```

## Respuestas

### 200 — Editada

```json
{
  "success": true,
  "data": {
    "id": 4,
    "name": "COCA COLA COMPANY"
  },
  "message": "Marca editada con éxito"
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

### 404 — No existe

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="put" data-path="/api/brands/{brand_id}"></div>
