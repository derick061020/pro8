---
title: Placas de un cliente
description: "Placas de vehículo registradas para un cliente habilitado (giro grifo / estación de servicio)."
sidebar_position: 9
sidebar_label: GET Placas de un cliente
---

# Placas de un cliente

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/plates/{customer_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Placas de vehículo registradas para un cliente habilitado (giro grifo / estación de servicio).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Errores:**
- Cliente inexistente o inhabilitado: HTTP 200 con `success: false` y `data: []`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `customer_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Placas

```json
{
  "success": true,
  "data": [
    {
      "id": 5,
      "value": "ABC-123"
    },
    {
      "id": 6,
      "value": "XYZ-987"
    }
  ]
}
```

### 200 — Cliente no válido

```json
{
  "success": false,
  "message": "El cliente no existe o no está habilitado",
  "data": []
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/plates/{customer_id}"></div>
