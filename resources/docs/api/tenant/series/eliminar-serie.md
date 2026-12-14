---
title: Eliminar serie
description: "Elimina una serie que todavía no tiene comprobantes."
sidebar_position: 5
sidebar_label: DELETE Eliminar serie
---

# Eliminar serie

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/series/{series_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina una serie que todavía no tiene comprobantes.

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Errores:** `409` si la serie ya tiene comprobantes emitidos o está asignada a usuarios/registros; `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `series_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminada

```json
{
  "success": true,
  "data": {
    "id": 12
  },
  "message": "Serie eliminada con éxito"
}
```

### 409 — En uso

```json
{
  "success": false,
  "message": "No se puede eliminar: la serie ya tiene comprobantes emitidos."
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

<div class="docs-try" data-method="delete" data-path="/api/series/{series_id}"></div>
