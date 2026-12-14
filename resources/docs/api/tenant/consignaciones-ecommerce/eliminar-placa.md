---
title: Eliminar placa
description: "Elimina una placa por su id."
sidebar_position: 11
sidebar_label: POST Eliminar placa
---

# Eliminar placa

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/plates/{plate_id}/destroy</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina una placa por su id.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Errores:**
- Id inexistente: HTTP 200 con `success: false`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `plate_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminada

```json
{
  "success": true,
  "message": "Placa eliminada con éxito"
}
```

### 200 — No existe

```json
{
  "success": false,
  "message": "La placa no existe"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/plates/{plate_id}/destroy"></div>
