---
title: Eliminar vehículo
description: "Elimina un registro."
sidebar_position: 10
sidebar_label: DELETE Eliminar vehículo
---

# Eliminar vehículo

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/transports/{transport_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina un registro.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Errores:** `409` si está siendo usado por guías emitidas (desactívalo con `is_active: false`); `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `transport_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminado

```json
{
  "success": true,
  "data": {
    "id": 2
  },
  "message": "Vehículo eliminado con éxito"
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

<div class="docs-try" data-method="delete" data-path="/api/transports/{transport_id}"></div>
