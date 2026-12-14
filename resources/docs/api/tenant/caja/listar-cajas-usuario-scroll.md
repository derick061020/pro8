---
title: Listar cajas del usuario (scroll)
description: "Lista las cajas del usuario autenticado con paginación por cursor, ideal para scroll infinito."
sidebar_position: 8
sidebar_label: GET Listar cajas del usuario (scroll)
---

# Listar cajas del usuario (scroll)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/cash/records-scroll</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista las cajas **del usuario autenticado** con paginación por cursor, ideal para scroll infinito.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`. **Esta respuesta no incluye `success`**: trae solo `data` y `pagination`.

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no |  | Busca por referencia o monto de ingreso exacto. |
| `state` | query | no | `true` | `true` solo aperturadas, `false` solo cerradas. |
| `date_start` | query | no | `2026-11-01` | Desde esta fecha de apertura (`YYYY-MM-DD`). Se aplica solo si también envías `date_end`. |
| `date_end` | query | no | `2026-11-30` | Hasta esta fecha de apertura. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Listado

```json
{
  "data": [
    {
      "id": 4,
      "user_id": 5,
      "user_name": "JUAN PEREZ",
      "date_opening": "2026-11-07",
      "time_opening": "08:00:12",
      "opening": "2026-11-07 08:00:12",
      "date_closed": null,
      "time_closed": null,
      "closed": null,
      "beginning_balance": 100.0,
      "final_balance": 0.0,
      "income": 0.0,
      "current_income": 350.5,
      "current_final_balance": 450.5,
      "state": true,
      "state_description": "Aperturada",
      "reference_number": "CAJA-0004"
    },
    {
      "id": 3,
      "user_id": 5,
      "user_name": "JUAN PEREZ",
      "date_opening": "2026-11-06",
      "time_opening": "08:05:00",
      "opening": "2026-11-06 08:05:00",
      "date_closed": "2026-11-06",
      "time_closed": "21:40:10",
      "closed": "2026-11-06 21:40:10",
      "beginning_balance": 100.0,
      "final_balance": 812.4,
      "income": 712.4,
      "current_income": 712.4,
      "current_final_balance": 812.4,
      "state": false,
      "state_description": "Cerrada",
      "reference_number": "CAJA-0003"
    }
  ],
  "pagination": {
    "next_cursor": "eyJpZCI6MywiX3BvaW50c1RvTmV4dEl0ZW1zIjp0cnVlfQ",
    "has_more": true
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/cash/records-scroll"></div>
