---
title: Eliminar caja
description: "Elimina una caja que no tiene movimientos (solo el saldo inicial)."
sidebar_position: 11
sidebar_label: DELETE Eliminar caja
---

# Eliminar caja

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/cash/{cash_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina una caja que no tiene movimientos (solo el saldo inicial).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `cash_id` | integer | Sí | Id de la caja. |

**Reglas:**
- No se elimina una caja con cobros o pagos registrados.
- No se elimina una caja cerrada con arqueo.

**Errores:**
- `200` con `success: false` y `message` cuando una regla lo impide.
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `cash_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminada

```json
{
  "success": true,
  "message": "Caja eliminada con éxito"
}
```

### 200 — Con movimientos

```json
{
  "success": false,
  "message": "No puede eliminar la caja: tiene cobros o pagos registrados."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="delete" data-path="/api/cash/{cash_id}"></div>
