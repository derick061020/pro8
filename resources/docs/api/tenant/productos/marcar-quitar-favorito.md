---
title: Marcar o quitar favorito
description: "⚠️ Este endpoint usa GET por compatibilidad; próximamente tendrá una versión POST."
sidebar_position: 11
sidebar_label: GET Marcar o quitar favorito
---

# Marcar o quitar favorito

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/items/change-favorite/{item_id}/{favorite_value}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

⚠️ Este endpoint usa GET por compatibilidad; próximamente tendrá una versión POST.

Marca (`favorite_value = 1`) o quita (`0`) el producto de favoritos del punto de venta.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Errores:**
- Si el id no existe responde **HTTP 500** con `success: false` y `message` `No query results for model [...]` (no `404`).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `item_id` | ruta | sí | `1` |  |
| `favorite_value` | ruta | sí | `1` |  |

## Respuestas

### 200 — Agregado

```json
{
  "success": true,
  "message": "Agregado a favoritos"
}
```

### 500 — Id inexistente

```json
{
  "success": false,
  "message": "No query results for model [App\\Models\\Tenant\\Item]."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/items/change-favorite/{item_id}/{favorite_value}"></div>
