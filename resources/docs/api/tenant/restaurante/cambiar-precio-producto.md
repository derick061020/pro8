---
title: Cambiar precio de un producto
description: "Cambia el precio de venta unitario del producto."
sidebar_position: 11
sidebar_label: POST Cambiar precio de un producto
---

# Cambiar precio de un producto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/items/price</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Cambia el precio de venta unitario del producto.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id del producto. |
| `sale_unit_price` | numeric | Sí | Nuevo precio de venta. |

**Reglas:**
- La app solo debe mostrar esta opción si `permission_edit_item_prices` es `true` en **Datos iniciales**; el servidor no lo valida.

**Errores:**
- `500` si el producto no existe.

## Cuerpo

`Content-Type: application/json`

```json
{
  "id": "1",
  "sale_unit_price": 34.0
}
```

## Respuestas

### 200 — Editado

```json
{
  "success": true,
  "message": "Precio editado correctamente."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/items/price"></div>
