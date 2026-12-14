---
title: Mover pedido a otra mesa
description: "Mueve el pedido completo (productos, total, cliente, mozo, comandas) de una mesa a otra y deja libre la mesa de origen."
sidebar_position: 19
sidebar_label: POST Mover pedido a otra mesa
---

# Mover pedido a otra mesa

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/order/change-table</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Mueve el pedido completo (productos, total, cliente, mozo, comandas) de una mesa a otra y deja libre la mesa de origen.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `tableid_origin` | integer | Sí | Mesa de origen (distinta del destino). |
| `tableid_destination` | integer | Sí | Mesa de destino. |

**Reglas:**
- El pedido de la mesa destino se **reemplaza**: verifica antes que esté libre.

**Errores:**
- `200` con `success: false` y `message` si alguna mesa no existe o faltan campos.

## Cuerpo

`Content-Type: application/json`

```json
{
  "tableid_origin": "1",
  "tableid_destination": "2"
}
```

## Respuestas

### 200 — Movido

```json
{
  "success": true,
  "message": "Los datos de la mesa se han movido correctamente."
}
```

### 200 — Destino inexistente

```json
{
  "success": false,
  "message": "La mesa destino no existe."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/order/change-table"></div>
