---
title: Listar bandeja de pagos recibidos
description: "Lista la bandeja de pagos recibidos, del más reciente al más antiguo."
sidebar_position: 7
sidebar_label: GET Listar bandeja de pagos recibidos
---

# Listar bandeja de pagos recibidos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/received-payments/records-scroll</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista la bandeja de pagos recibidos, del más reciente al más antiguo. La bandeja es **compartida**: todos los usuarios ven los mismos pagos.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`.

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

Estados (`status`): `pending` (por asignar), `matched` (asignado a un comprobante), `discarded` (descartado).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `status` | query | no | `pending` | `pending`, `matched` o `discarded`. |
| `provider` | query | no | `YAPE` | `YAPE` o `PLIN`. |
| `device_id` | query | no |  | Equipo que capturó el pago. |
| `input` | query | no |  | Busca en el remitente o en el texto de la notificación. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Bandeja

```json
{
  "success": true,
  "data": [
    {
      "id": 12,
      "provider": "YAPE",
      "amount": 25.5,
      "sender_name": "MARIA LOPEZ",
      "raw_text": "Yape! MARIA LOPEZ te envió un pago por S/ 25.50",
      "package_name": "com.bcp.innovacxion.yapeapp",
      "posted_at": "2026-11-07 13:42:05",
      "device_id": "caja-1-android",
      "dedup_hash": "a3f1c9e2b7d4...",
      "status": "pending",
      "matched_document_id": null,
      "matched_document_payment_id": null,
      "claimed_by_user_id": null,
      "created_at": "2026-11-07 13:42:06"
    },
    {
      "id": 12,
      "provider": "YAPE",
      "amount": 25.5,
      "sender_name": "MARIA LOPEZ",
      "raw_text": "Yape! MARIA LOPEZ te envió un pago por S/ 25.50",
      "package_name": "com.bcp.innovacxion.yapeapp",
      "posted_at": "2026-11-07 13:42:05",
      "device_id": "caja-1-android",
      "dedup_hash": "a3f1c9e2b7d4...",
      "status": "matched",
      "matched_document_id": 1520,
      "matched_document_payment_id": 58,
      "claimed_by_user_id": 5,
      "created_at": "2026-11-07 13:42:06"
    }
  ],
  "pagination": {
    "next_cursor": "eyJpZCI6MTUsIl9wb2ludHNUb05leHRJdGVtcyI6dHJ1ZX0",
    "has_more": true
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/received-payments/records-scroll"></div>
