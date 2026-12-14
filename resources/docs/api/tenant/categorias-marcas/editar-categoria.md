---
title: Editar categoría
description: "Cambia el nombre."
sidebar_position: 3
sidebar_label: PUT Editar categoría
---

# Editar categoría

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/categories/{category_id}</code></p>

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
| `category_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "name": "BEBIDAS Y JUGOS"
}
```

## Respuestas

### 200 — Editada

```json
{
  "success": true,
  "data": {
    "id": 7,
    "name": "BEBIDAS Y JUGOS"
  },
  "message": "Categoría editada con éxito"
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

<div class="docs-try" data-method="put" data-path="/api/categories/{category_id}"></div>
