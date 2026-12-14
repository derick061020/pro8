---
title: Cambiar estado de pedido de la tienda virtual
description: "Cambia el estado de un pedido de la tienda virtual."
sidebar_position: 13
sidebar_label: POST Cambiar estado de pedido de la tienda virtual
---

# Cambiar estado de pedido de la tienda virtual

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/orders</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Cambia el estado de un pedido de la tienda virtual.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id del pedido. |
| `status_order_id` | integer | Sí | Nuevo estado (ver *Pedidos de la tienda virtual*). |

**Reglas:**
- No hay validación de campos: un `status_order_id` inexistente produce error.

**Errores:**
- Si el id no existe responde **HTTP 404** con `success: false` y `message` `Registro no encontrado.`

## Cuerpo

`Content-Type: application/json`

```json
{
  "id": "1",
  "status_order_id": 2
}
```

## Respuestas

### 200 — Actualizado

```json
{
  "success": true,
  "message": "Orden actualizada con éxito"
}
```

### 404 — Id inexistente

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/orders"></div>
