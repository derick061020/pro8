---
title: Activar o poner fuera de servicio una mesa
description: "Alterna la mesa entre activa y fuera de servicio."
sidebar_position: 20
sidebar_label: POST Activar o poner fuera de servicio una mesa
---

# Activar o poner fuera de servicio una mesa

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/table/toggle-active</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Alterna la mesa entre activa y fuera de servicio.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. En el éxito trae `is_active` con el nuevo estado.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `table_id` | integer | Sí | Id de la mesa. |

**Reglas:**
- No se desactiva una mesa que pertenece a un grupo (sepárala primero).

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

### 200 — Fuera de servicio

```json
{
  "success": true,
  "is_active": false,
  "message": "Mesa M7 fuera de servicio"
}
```

### 400 — En grupo

```json
{
  "success": false,
  "message": "Esta mesa ya pertence a un grupo. Separarla primero."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/table/toggle-active"></div>
