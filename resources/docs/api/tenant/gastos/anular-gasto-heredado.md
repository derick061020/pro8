---
title: Anular gasto (heredado)
description: "Vía recomendada"
sidebar_position: 8
sidebar_label: POST Anular gasto (heredado)
---

# Anular gasto (heredado)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/finances/expense/{expense_id}/void</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

**Vía recomendada:** `POST /api/expenses/{id}/void` (`409` si ya está anulado o pertenece a una caja cerrada; `403` si es de otro vendedor). Anular un gasto ya anulado responde aquí `200` con `success: false`.

Anula un gasto (estado `11`) y revierte sus pagos en caja/bancos.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Sin cuerpo.

**Respuestas:** `200` con `success: true`; `200` con `success: false` si el gasto pertenece a una caja cerrada u otra regla lo impide; `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `expense_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Anulado

```json
{
  "success": true,
  "data": {
    "id": 25
  },
  "message": "Gasto anulado exitosamente"
}
```

### 200 — Caja cerrada

```json
{
  "success": false,
  "message": "No se puede anular un gasto que pertenece a una caja cerrada"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/finances/expense/{expense_id}/void"></div>
