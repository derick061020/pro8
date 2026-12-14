---
title: Verificar si el usuario puede abrir caja
description: "Comprueba si el usuario autenticado ya tiene una caja abierta, antes de mostrar el formulario de apertura."
sidebar_position: 5
sidebar_label: GET Verificar si el usuario puede abrir caja
---

# Verificar si el usuario puede abrir caja

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/cash/check-open-cash</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Comprueba si el usuario autenticado ya tiene una caja abierta, antes de mostrar el formulario de apertura.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. **Atención:** aquí `success: true` significa que **ya hay una caja abierta** (no puede abrir otra) y `success: false` que puede abrir una nueva.

## Respuestas

### 200 — Ya tiene caja

```json
{
  "success": true,
  "message": "No puede crear caja chica, por favor cierre caja chica para el usuario definido"
}
```

### 200 — Puede abrir

```json
{
  "success": false,
  "message": null
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/cash/check-open-cash"></div>
