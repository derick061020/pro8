---
title: Enviar nota de venta por correo
description: "Envía la nota de venta en PDF por correo electrónico usando la configuración de correo de la empresa."
sidebar_position: 10
sidebar_label: POST Enviar nota de venta por correo
---

# Enviar nota de venta por correo

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/sale-note/email</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Envía la nota de venta en PDF por correo electrónico usando la configuración de correo de la empresa.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). No se restringe por vendedor: cualquier usuario puede operar sobre cualquier registro de la empresa.

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id del registro. |
| `email` | string | Sí | Correo de destino. Para varios destinatarios sepáralos con coma. |

**Reglas y errores:** no hay validación del cuerpo; la respuesta es `success: true` aunque el correo no llegue (el envío queda en el historial de correos de la empresa). Un `id` inexistente responde `500`.

## Cuerpo

`Content-Type: application/json`

```json
{
  "id": "1",
  "email": "cliente@correo.com"
}
```

## Respuestas

### 200 — Enviado

```json
{
  "success": true,
  "message": "Email enviado correctamente."
}
```

### 500 — No existe

```json
{
  "success": false,
  "message": "Attempt to read property \"id\" on null"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/sale-note/email"></div>
