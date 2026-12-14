---
title: Descartar pago recibido
description: "Marca un pago pendiente como discarded (no se asigna a ningún comprobante)."
sidebar_position: 10
sidebar_label: POST Descartar pago recibido
---

# Descartar pago recibido

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/received-payments/{received_payment_id}/discard</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Marca un pago pendiente como `discarded` (no se asigna a ningún comprobante). Sin cuerpo.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id del pago recibido. |

**Errores:**
- `409` si el pago ya fue reclamado.
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `received_payment_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Descartado

```json
{
  "success": true,
  "message": "Pago descartado con exito",
  "data": {
    "id": 12,
    "provider": "YAPE",
    "amount": 25.5,
    "sender_name": "MARIA LOPEZ",
    "raw_text": "Yape! MARIA LOPEZ te envió un pago por S/ 25.50",
    "package_name": "com.bcp.innovacxion.yapeapp",
    "posted_at": "2026-11-07 13:42:05",
    "device_id": "caja-1-android",
    "dedup_hash": "a3f1c9e2b7d4...",
    "status": "discarded",
    "matched_document_id": null,
    "matched_document_payment_id": null,
    "claimed_by_user_id": null,
    "created_at": "2026-11-07 13:42:06"
  }
}
```

### 409 — Ya reclamado

```json
{
  "success": false,
  "message": "No se puede descartar un pago ya reclamado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/received-payments/{received_payment_id}/discard"></div>
