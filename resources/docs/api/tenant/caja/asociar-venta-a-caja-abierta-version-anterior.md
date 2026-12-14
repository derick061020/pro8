---
title: Asociar venta a la caja abierta (versión anterior)
description: "Versión anterior de Asociar venta a la caja abierta."
sidebar_position: 13
sidebar_label: POST Asociar venta a la caja abierta (versión anterior)
---

# Asociar venta a la caja abierta (versión anterior)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/cash/cash_document</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Versión anterior de **Asociar venta a la caja abierta**. Mismo cuerpo y respuesta, pero **no valida los campos** y, si se llama dos veces para la misma venta, puede duplicar el registro de sus pagos en la caja. Para integraciones nuevas usa `POST /api/cash/store-cash-document`.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `document_id` | integer | Sí, si no envías `sale_note_id` | Id del comprobante. |
| `sale_note_id` | integer | Sí, si no envías `document_id` | Id de la nota de venta. |
| `quotation_id` | integer | No | Id de la cotización de origen. |

**Errores:**
- `404` `{success: false, message: "Registro no encontrado."}` si el usuario no tiene caja abierta o el id no existe.

## Cuerpo

`Content-Type: application/json`

```json
{
  "document_id": null,
  "sale_note_id": "1",
  "quotation_id": null
}
```

## Respuestas

### 200 — Asociada

```json
{
  "success": true,
  "message": "Venta con éxito"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/cash/cash_document"></div>
