---
title: Eliminar marca
description: "Elimina una marca sin productos asociados."
sidebar_position: 9
sidebar_label: DELETE Eliminar marca
---

# Eliminar marca

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/brands/{brand_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina una marca sin productos asociados.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Errores:** `409` si hay productos que la usan; `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `brand_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminada

```json
{
  "success": true,
  "data": {
    "id": 4
  },
  "message": "Marca eliminada con éxito"
}
```

### 409 — En uso

```json
{
  "success": false,
  "message": "La marca está siendo usada por productos, no se puede eliminar."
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

<div class="docs-try" data-method="delete" data-path="/api/brands/{brand_id}"></div>
