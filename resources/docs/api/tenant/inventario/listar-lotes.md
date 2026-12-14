---
title: Listar lotes
description: "Lista los lotes de productos con su código, cantidad disponible y fecha de vencimiento."
sidebar_position: 19
sidebar_label: GET Listar lotes
---

# Listar lotes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/item-lots-groups</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista los **lotes** de productos con su código, cantidad disponible y fecha de vencimiento. Los lotes no se guardan por almacén.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`.

**Parámetros de la URL (query):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `item_id` | integer | No | Producto. |
| `available` | 0 / 1 | No | `1` = con cantidad > 0; `0` = agotados. |
| `expired` | 0 / 1 | No | `1` = vencidos; `0` = vigentes o sin fecha de vencimiento. |
| `search` | string | No | Coincidencia parcial en el código del lote. |
| `limit / cursor` | integer / string | No | Paginación por cursor (`limit` de 1 a 100, por defecto 15). |

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

**Errores:**
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `item_id` | query | sí | `1` | Producto. |
| `available` | query | sí | `1` | Con cantidad. |
| `expired` | query | no | `0` | Vigentes. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Lotes

```json
{
  "success": true,
  "data": [
    {
      "id": 66,
      "code": "L2026-118",
      "quantity": 40.0,
      "date_of_due": "2027-03-31",
      "expired": false,
      "item": {
        "id": 52,
        "internal_id": "MED-AMOX",
        "description": "AMOXICILINA 500 MG X 100",
        "unit_type_id": "NIU"
      },
      "created_at": "2026-10-02 08:44:00"
    }
  ],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/item-lots-groups"></div>
