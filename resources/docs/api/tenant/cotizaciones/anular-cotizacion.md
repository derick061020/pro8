---
title: Anular cotización
description: "Anula la cotización (estado 11)."
sidebar_position: 4
sidebar_label: POST Anular cotización
---

# Anular cotización

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/quotations/{quotation_id}/void</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Anula la cotización (estado `11`). Si tenía pagos registrados, salen de caja/bancos.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

Sin cuerpo.

**Errores:** `409` si ya está anulada; `403`; `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `quotation_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Anulada

```json
{
  "success": true,
  "data": {
    "id": 33,
    "number_full": "COT-33",
    "state_type_id": "11",
    "state_type_description": "Anulado",
    "date_of_issue": "2026-11-07",
    "customer_id": 1,
    "currency_type_id": "PEN",
    "total": 23.6,
    "items_count": 1
  },
  "message": "Cotización anulada con éxito"
}
```

### 409 — Ya anulada

```json
{
  "success": false,
  "message": "La cotización ya está anulada."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/quotations/{quotation_id}/void"></div>
