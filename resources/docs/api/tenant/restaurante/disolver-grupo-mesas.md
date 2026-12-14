---
title: Disolver grupo de mesas
description: "Disuelve el grupo"
sidebar_position: 26
sidebar_label: POST Disolver grupo de mesas
---

# Disolver grupo de mesas

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/tables/group/disband</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Disuelve el grupo: la mesa principal conserva el pedido y las secundarias quedan libres y vacías.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `group_id` | integer | Sí | Id del grupo. |

**Errores:**
- `404` `{success: false, message}` si el grupo no existe.
- `400` si alguna mesa secundaria tiene productos.

## Cuerpo

`Content-Type: application/json`

```json
{
  "group_id": "1"
}
```

## Respuestas

### 200 — Disuelto

```json
{
  "success": true,
  "message": "Grupo disuelto exitosamente"
}
```

### 404 — No existe

```json
{
  "success": false,
  "message": "Grupo no encontrado"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/tables/group/disband"></div>
