---
title: Eliminar transportista
description: "Elimina un registro."
sidebar_position: 15
sidebar_label: DELETE Eliminar transportista
---

# Eliminar transportista

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/dispatchers/{dispatcher_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina un registro.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Errores:** `409` si está siendo usado por guías emitidas (desactívalo con `is_active: false`); `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `dispatcher_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminado

```json
{
  "success": true,
  "data": {
    "id": 1
  },
  "message": "Transportista eliminado con éxito"
}
```

### 409 — En uso

```json
{
  "success": false,
  "message": "El registro está siendo usado por otros registros y no se puede eliminar."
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

<div class="docs-try" data-method="delete" data-path="/api/dispatchers/{dispatcher_id}"></div>
