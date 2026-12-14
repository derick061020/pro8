---
title: Eliminar motivo de ingreso
description: "Elimina un registro que no esté en uso."
sidebar_position: 20
sidebar_label: DELETE Eliminar motivo de ingreso
---

# Eliminar motivo de ingreso

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/income-reasons/{income_reason_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina un registro que no esté en uso.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Errores:** `409` si está siendo usado por otros registros; `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `income_reason_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminado

```json
{
  "success": true,
  "data": {
    "id": 1
  },
  "message": "Motivo de ingreso eliminado con éxito"
}
```

### 409 — En uso

```json
{
  "success": false,
  "message": "El motivo está siendo usado por ingresos registrados, no se puede eliminar."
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

<div class="docs-try" data-method="delete" data-path="/api/income-reasons/{income_reason_id}"></div>
