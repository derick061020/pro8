---
title: Renombrar mesa
description: "Cambia el nombre visible y la forma de una mesa."
sidebar_position: 18
sidebar_label: POST Renombrar mesa
---

# Renombrar mesa

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/label-table/save</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Cambia el nombre visible y la forma de una mesa.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id de la mesa. |
| `label` | string | Sí | Nuevo nombre. |
| `shape` | string | Sí | Forma (`CUADRADO`, `REDONDO`...). |

**Errores:**
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Cuerpo

`Content-Type: application/json`

```json
{
  "id": "1",
  "label": "VIP 1",
  "shape": "REDONDO"
}
```

## Respuestas

### 200 — Actualizada

```json
{
  "success": true,
  "message": "Mesa actualizada con éxito."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/label-table/save"></div>
