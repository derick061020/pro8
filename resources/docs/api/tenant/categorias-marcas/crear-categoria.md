---
title: Crear categoría
description: "Registra una categoría."
sidebar_position: 10
sidebar_label: POST Crear categoría
---

# Crear categoría

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/categories</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Registra una categoría.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `name` | string | Sí | Nombre. Único. |

**Formato de respuesta propio de este endpoint** (distinto del estándar):
- Correcto: `200` con `{"success": true, "category": {...}}` (la categoría viene en `category`, no en `data`).
- Nombre repetido: **`400`** con `{"success": false, "message": "Esa categoría ya esta registrada"}`.
- Sin nombre: `422` con `{"success": false, "message": "El nombre de Categoría debe ser obligatorio"}` (`message` es texto, no objeto).

## Cuerpo

`Content-Type: application/json`

```json
{
  "name": "BEBIDAS"
}
```

## Respuestas

### 200 — Creada

```json
{
  "success": true,
  "category": {
    "name": "BEBIDAS",
    "updated_at": "2026-11-07T15:20:11.000000Z",
    "created_at": "2026-11-07T15:20:11.000000Z",
    "id": 7
  }
}
```

### 400 — Repetida

```json
{
  "success": false,
  "message": "Esa categoría ya esta registrada"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/categories"></div>
