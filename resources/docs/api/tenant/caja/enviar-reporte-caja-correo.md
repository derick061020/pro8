---
title: Enviar reporte de caja por correo
description: "Envía por correo el reporte general de la caja en PDF."
sidebar_position: 15
sidebar_label: POST Enviar reporte de caja por correo
---

# Enviar reporte de caja por correo

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/cash/email</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Envía por correo el reporte general de la caja en PDF.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `email` | string | Sí | Correo destino. Puedes enviar varios separados por coma. |
| `cash_id` | integer | Sí | Id de la caja. |

**Errores:**
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de campos. (falta `email`).
- `404` `{success: false, message: "Registro no encontrado."}` si `cash_id` no existe.

## Cuerpo

`Content-Type: application/json`

```json
{
  "email": "administracion@empresa.com",
  "cash_id": "1"
}
```

## Respuestas

### 200 — Enviado

```json
{
  "success": true
}
```

### 422 — Sin correo

```json
{
  "success": false,
  "message": {
    "email": [
      "El campo email es obligatorio."
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/cash/email"></div>
