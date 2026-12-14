---
title: Cambiar mi establecimiento
description: "Cambia el establecimiento del usuario del token."
sidebar_position: 8
sidebar_label: POST Cambiar mi establecimiento
---

# Cambiar mi establecimiento

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/establishments/change-user</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Cambia el establecimiento del **usuario del token**. Desde ese momento series, almacén, caja y cliente por defecto se toman del nuevo establecimiento.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `establishment_id` | integer | Sí | Id de un establecimiento existente. |

**Errores:**
- Validación: `422` con `{success: false, message: {campo: [mensajes]}}`. (id inexistente).

## Cuerpo

`Content-Type: application/json`

```json
{
  "establishment_id": "1"
}
```

## Respuestas

### 200 — Cambiado

```json
{
  "success": true,
  "message": "Establecimiento actualizado con éxito"
}
```

### 422 — No existe

```json
{
  "success": false,
  "message": {
    "establishment_id": [
      "El campo establishment id seleccionado es inválido."
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/establishments/change-user"></div>
