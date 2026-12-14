---
title: Vendeya: alternar favorito
description: "Alterna el producto entre favorito y no favorito."
sidebar_position: 16
sidebar_label: POST Vendeya: alternar favorito
---

# Vendeya: alternar favorito

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/sellnow/favoriteitem</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Alterna el producto entre favorito y no favorito.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id del producto. |

**Errores:**
- Si el id no existe responde **HTTP 404** con `success: false` y `message` `Registro no encontrado.`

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

### 404 — Id inexistente

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/sellnow/favoriteitem"></div>
