---
title: Avanzar estado de una comanda
description: "⚠️ Este endpoint usa GET por compatibilidad; próximamente tendrá una versión POST."
sidebar_position: 30
sidebar_label: GET Avanzar estado de una comanda
---

# Avanzar estado de una comanda

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/command-status/set/{command_item_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

⚠️ Este endpoint usa GET por compatibilidad; próximamente tendrá una versión POST.

Avanza la comanda al siguiente estado (1 → 2 → 3 → 4; en 4 se queda). Cuando todas las comandas de la mesa están entregadas, el pedido pasa a `served`.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. En el éxito trae `kitchen_complete`, `order_status`, `table_id` e `is_paid`.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | integer | Sí | Id de la comanda (`id` en **Comandas por estado**). |

**Errores:**
- `200` con `success: false` si la comanda no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `command_item_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Avanzada

```json
{
  "success": true,
  "message": "Estado cambiado con éxito",
  "kitchen_complete": true,
  "order_status": "served",
  "table_id": 7,
  "is_paid": false
}
```

### 200 — No existe

```json
{
  "success": false,
  "message": "Orden no encontrada"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/command-status/set/{command_item_id}"></div>
