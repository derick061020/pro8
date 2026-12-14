---
title: Recalcular total del grupo
description: "Recalcula el total del grupo como la suma de los totales de sus mesas."
sidebar_position: 27
sidebar_label: POST Recalcular total del grupo
---

# Recalcular total del grupo

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/tables/group/recalculate</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Recalcula el total del grupo como la suma de los totales de sus mesas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. En el éxito trae `total`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `group_id` | integer | Sí | Id del grupo. |

**Errores:**
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de campos.

## Cuerpo

`Content-Type: application/json`

```json
{
  "group_id": "1"
}
```

## Respuestas

### 200 — Total

```json
{
  "success": true,
  "total": "128.00"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/tables/group/recalculate"></div>
