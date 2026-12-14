---
title: Restaurar mesa a su ambiente original
description: "Devuelve una mesa movida a su ambiente original."
sidebar_position: 22
sidebar_label: POST Restaurar mesa a su ambiente original
---

# Restaurar mesa a su ambiente original

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/table/restaurar-ambiente</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve una mesa movida a su ambiente original.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `table_id` | integer | Sí | Id de la mesa. |

**Reglas:**
- La mesa debe haber sido movida, estar libre, activa y no pertenecer a un grupo.

**Errores:**
- `400` `{success: false, message}` si una regla lo impide.
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de campos.

## Cuerpo

`Content-Type: application/json`

```json
{
  "table_id": "1"
}
```

## Respuestas

### 200 — Restaurada

```json
{
  "success": true,
  "message": "Mesa M7 restaurada a Salón",
  "mesa": {
    "id": 7,
    "label": "M7",
    "environment": "Salón",
    "original_environment": null
  }
}
```

### 400 — No movida

```json
{
  "success": false,
  "message": "La mesa no ha sido movida de su ambiente original"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/table/restaurar-ambiente"></div>
