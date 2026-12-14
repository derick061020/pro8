---
title: ¿Mesa completamente servida?
description: "Indica si todas las comandas de la mesa están entregadas."
sidebar_position: 31
sidebar_label: GET ¿Mesa completamente servida?
---

# ¿Mesa completamente servida?

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/command-status/served/{restaurant_table_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Indica si todas las comandas de la mesa están entregadas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Devuelve solo `true` o `false` (sin objeto). Una mesa sin comandas devuelve `false`.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `tableId` | integer | Sí | Id de la mesa. |

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `restaurant_table_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Servida

```json
true
```

### 200 — Pendiente

```json
false
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/command-status/served/{restaurant_table_id}"></div>
