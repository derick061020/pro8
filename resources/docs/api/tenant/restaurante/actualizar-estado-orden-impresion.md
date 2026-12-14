---
title: Actualizar estado de orden de impresión
description: "El servicio de impresión confirma el resultado de una orden."
sidebar_position: 33
sidebar_label: PUT Actualizar estado de orden de impresión
---

# Actualizar estado de orden de impresión

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/print-orders/{print_order_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

El servicio de impresión confirma el resultado de una orden.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Devuelve la orden actualizada (sin `success`).

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id de la orden. |

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `status` | integer | Sí | `0` pendiente, `1` procesando, `2` impresa, `3` con error. |

**Errores:**
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de campos.
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `print_order_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "status": 2
}
```

## Respuestas

### 200 — Actualizada

```json
{
  "id": 88,
  "name_printer": "COCINA-01",
  "status": 2,
  "pdf_b64": "JVBERi0xLjcKJcfsj6IK...",
  "created_at": "2026-11-07T19:10:00.000000Z",
  "updated_at": "2026-11-07T19:10:04.000000Z"
}
```

### 422 — Estado inválido

```json
{
  "success": false,
  "message": {
    "status": [
      "El campo status seleccionado es inválido."
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="put" data-path="/api/print-orders/{print_order_id}"></div>
