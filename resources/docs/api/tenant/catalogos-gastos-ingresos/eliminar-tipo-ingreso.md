---
title: Eliminar tipo de ingreso
description: "Elimina un registro que no esté en uso."
sidebar_position: 25
sidebar_label: DELETE Eliminar tipo de ingreso
---

# Eliminar tipo de ingreso

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/income-types/{income_type_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina un registro que no esté en uso.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Errores:** `409` si está siendo usado por otros registros; `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `income_type_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminado

```json
{
  "success": true,
  "data": {
    "id": 1
  },
  "message": "Tipo de ingreso eliminado con éxito"
}
```

### 409 — En uso

```json
{
  "success": false,
  "message": "El tipo está siendo usado por ingresos registrados, no se puede eliminar."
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

<div class="docs-try" data-method="delete" data-path="/api/income-types/{income_type_id}"></div>
