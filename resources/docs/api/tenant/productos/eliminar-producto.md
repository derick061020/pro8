---
title: Eliminar producto
description: "Elimina un producto que no esté siendo usado (ventas, compras, movimientos)."
sidebar_position: 10
sidebar_label: DELETE Eliminar producto
---

# Eliminar producto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/items/{item_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina un producto que no esté siendo usado (ventas, compras, movimientos). Borra también sus lotes de cabecera, imágenes adicionales y su inventario inicial.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Errores:**
- Con variaciones registradas o en uso: HTTP 200 con `success: false`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `item_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Eliminado

```json
{
  "success": true,
  "message": "Producto eliminado con éxito"
}
```

### 200 — En uso

```json
{
  "success": false,
  "message": "El producto esta siendo usado por otros registros, no puede eliminar"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="delete" data-path="/api/items/{item_id}"></div>
