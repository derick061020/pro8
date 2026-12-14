---
title: Listar mozos para el inicio de sesión
description: "Devuelve los usuarios con rol de mozo (nombre y correo) para mostrar la lista de selección en la pantalla de inicio de sesión de la app de mozos, antes de tener token."
sidebar_position: 1
sidebar_label: GET Listar mozos para el inicio de sesión
---

# Listar mozos para el inicio de sesión

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/list-waiter</code></p>

**Autenticación:** ninguna.

Devuelve los usuarios con rol de mozo (nombre y correo) para mostrar la lista de selección en la pantalla de inicio de sesión de la app de mozos, antes de tener token.

**Endpoint público:** no requiere token (auth: *No Auth*). Solo necesita que la URL sea la del dominio de tu empresa. Tiene límite de peticiones por minuto.

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

Luego inicia sesión con **0. Autenticación → Iniciar sesión** usando el correo elegido.

## Respuestas

### 200 — Mozos

```json
{
  "success": true,
  "data": [
    {
      "name": "CARLOS RAMOS",
      "email": "carlos@empresa.com"
    },
    {
      "name": "LUCIA PAZ",
      "email": "lucia@empresa.com"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/list-waiter"></div>
