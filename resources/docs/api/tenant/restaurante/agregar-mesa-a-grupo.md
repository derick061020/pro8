---
title: Agregar mesa a un grupo
description: "Agrega una mesa secundaria al grupo."
sidebar_position: 24
sidebar_label: POST Agregar mesa a un grupo
---

# Agregar mesa a un grupo

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/tables/group/add</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Agrega una mesa secundaria al grupo.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `group_id` | integer | Sí | Id del grupo. |
| `table_id` | integer | Sí | Mesa a agregar: activa, libre, sin otro grupo y distinta de la principal. |

**Errores:**
- `400` `{success: false, message}` si una regla lo impide.
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de campos.

## Cuerpo

`Content-Type: application/json`

```json
{
  "group_id": "1",
  "table_id": "2"
}
```

## Respuestas

### 200 — Agregada

```json
{
  "success": true,
  "message": "Mesa M8 agregada al grupo exitosamente"
}
```

### 400 — Otro grupo

```json
{
  "success": false,
  "message": "Esta mesa ya pertenece a otro grupo"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/tables/group/add"></div>
