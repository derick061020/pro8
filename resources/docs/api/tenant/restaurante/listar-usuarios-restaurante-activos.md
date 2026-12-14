---
title: Listar usuarios de restaurante activos
description: "Lista los usuarios activos que tienen algún rol de restaurante (id, nombre y correo), para elegir quién atiende o validar su PIN."
sidebar_position: 6
sidebar_label: GET Listar usuarios de restaurante activos
---

# Listar usuarios de restaurante activos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/available-sellers</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista los usuarios activos que tienen algún rol de restaurante (id, nombre y correo), para elegir quién atiende o validar su PIN.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

## Respuestas

### 200 — Usuarios

```json
{
  "success": true,
  "message": "Vendedores disponibles",
  "data": [
    {
      "id": 7,
      "name": "CARLOS RAMOS",
      "email": "carlos@empresa.com"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/available-sellers"></div>
