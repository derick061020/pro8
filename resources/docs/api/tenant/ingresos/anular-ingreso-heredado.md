---
title: Anular ingreso (heredado)
description: "Vía recomendada"
sidebar_position: 5
sidebar_label: POST Anular ingreso (heredado)
---

# Anular ingreso (heredado)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/finances/income/{income_id}/void</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

**Vía recomendada:** `POST /api/incomes/{id}/void` (`409` si ya está anulado; `403` si es de otro vendedor). Anular un ingreso ya anulado responde aquí `200` con `success: false`.

Anula un ingreso (estado `11`) y revierte sus cobros.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Sin cuerpo. `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `income_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Anulado

```json
{
  "success": true,
  "message": "Ingreso anulado exitosamente"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/finances/income/{income_id}/void"></div>
