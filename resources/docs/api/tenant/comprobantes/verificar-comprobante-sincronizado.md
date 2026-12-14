---
title: Verificar comprobante sincronizado
description: "Devuelve el estado de un comprobante por su external_id y, si está aceptado y es factura o nota de factura, el CDR en base64."
sidebar_position: 6
sidebar_label: GET Verificar comprobante sincronizado
---

# Verificar comprobante sincronizado

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document_check_server/{document_external_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve el estado de un comprobante por su `external_id` y, si está **aceptado** y es factura o nota de factura, el CDR en base64. Complementa *Registrar comprobante emitido en otro servidor*.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). No se restringe por vendedor: cualquier usuario puede operar sobre cualquier registro de la empresa.

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. Respuesta `{success, state_type_id, file_cdr}`; `file_cdr` es `null` si no aplica.

**Errores:** `404` `{success: false, message}` si el `external_id` no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `document_external_id` | ruta | sí | `` |  |

## Respuestas

### 200 — Aceptado

```json
{
  "success": true,
  "state_type_id": "05",
  "file_cdr": "UEsDBBQAAAAIAGhUZ1kAAAAAAAAAAAAAAAAeAAAAUi0yMDEyMzQ1Njc4OS0wMS1GMDAxLTE1MjAueG1s..."
}
```

### 404 — No existe

```json
{
  "success": false,
  "message": "El documento con código externo 00000000-0000-0000-0000-000000000000, no se encuentra registrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document_check_server/{document_external_id}"></div>
