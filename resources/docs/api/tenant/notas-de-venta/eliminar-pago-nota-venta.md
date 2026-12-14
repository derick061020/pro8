---
title: Eliminar pago de nota de venta
description: "Elimina un pago y revierte su movimiento en caja o cuenta."
sidebar_position: 6
sidebar_label: DELETE Eliminar pago de nota de venta
---

# Eliminar pago de nota de venta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/sale-note-payments/{sale_note_payment_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Elimina un pago y revierte su movimiento en caja o cuenta. El id es el del **pago** (`data.payment.id` al registrarlo o `payments[].id` al listarlos).

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

**Errores:** `409` si el pago pertenece a una caja ya cerrada; `404` si el pago no existe; `403` si el registro es de otro vendedor.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `sale_note_payment_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Pago eliminado

```json
{
  "success": true,
  "data": {
    "id": 31,
    "summary": {
      "total": 50.0,
      "total_paid": 0.0,
      "total_difference": 50.0
    }
  },
  "message": "Pago eliminado con éxito"
}
```

### 409 — Caja cerrada

```json
{
  "success": false,
  "message": "No se puede eliminar este pago: pertenece a la caja #4, que ya está cerrada y su arqueo no puede cambiar. Si hubo un error, anula la operación: la devolución se registra en la caja abierta."
}
```

### 404 — No existe

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="delete" data-path="/api/sale-note-payments/{sale_note_payment_id}"></div>
