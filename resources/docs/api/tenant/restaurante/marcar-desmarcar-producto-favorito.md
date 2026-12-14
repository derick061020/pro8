---
title: Marcar o desmarcar producto favorito
description: "Alterna el producto entre favorito y no favorito de la carta (cada llamada invierte el estado)."
sidebar_position: 12
sidebar_label: POST Marcar o desmarcar producto favorito
---

# Marcar o desmarcar producto favorito

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/items/restaurant-favorite</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Alterna el producto entre favorito y no favorito de la carta (cada llamada invierte el estado).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id del producto. |

**Errores:**
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Cuerpo

`Content-Type: application/json`

```json
{
  "id": "1"
}
```

## Respuestas

### 200 — Agregado

```json
{
  "success": true,
  "message": "Producto agregado a favoritos"
}
```

### 200 — Quitado

```json
{
  "success": true,
  "message": "Producto quitado de favoritos"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/items/restaurant-favorite"></div>
