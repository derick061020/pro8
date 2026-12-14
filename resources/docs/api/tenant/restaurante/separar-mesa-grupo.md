---
title: Separar mesa de un grupo
description: "Separa una mesa secundaria de su grupo y la deja libre."
sidebar_position: 25
sidebar_label: POST Separar mesa de un grupo
---

# Separar mesa de un grupo

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/tables/group/remove</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Separa una mesa secundaria de su grupo y la deja libre. Si en el grupo solo queda la mesa principal, el grupo se disuelve automáticamente.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `table_id` | integer | Sí | Mesa secundaria a separar. |

**Reglas:**
- La mesa principal no se separa: disuelve el grupo completo.

**Errores:**
- `400` `{success: false, message}` si una regla lo impide.
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de campos.

## Cuerpo

`Content-Type: application/json`

```json
{
  "table_id": "2"
}
```

## Respuestas

### 200 — Separada

```json
{
  "success": true,
  "message": "Mesa M8 separada. El grupo fue disuelto automáticamente."
}
```

### 400 — Principal

```json
{
  "success": false,
  "message": "No puedes separar la mesa principal. Disuelve el grupo completo."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/tables/group/remove"></div>
