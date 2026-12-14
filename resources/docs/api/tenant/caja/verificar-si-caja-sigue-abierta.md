---
title: Verificar si una caja sigue abierta
description: "Indica si la caja indicada (por id de caja) sigue abierta."
sidebar_position: 4
sidebar_label: GET Verificar si una caja sigue abierta
---

# Verificar si una caja sigue abierta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/cash/opening_cash_check/{cash_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Indica si la caja indicada (por **id de caja**) sigue abierta.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. `success: true` si la caja existe y está abierta; `false` en otro caso.

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `cash_id` | integer | Sí | Id de la caja. |

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `cash_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Abierta

```json
{
  "success": true,
  "message": "Verificar si existe caja abierta",
  "data": {
    "cash_id": 4,
    "description": "CAJA-0004 2026-11-07 (JUAN PEREZ)"
  }
}
```

### 200 — Cerrada o inexistente

```json
{
  "success": false,
  "message": "Verificar si existe caja abierta",
  "data": {
    "cash_id": null,
    "description": ""
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/cash/opening_cash_check/{cash_id}"></div>
