---
title: Listar series
description: "Lista las series de productos (una por unidad, con su número de serie, almacén y si sigue disponible)."
sidebar_position: 17
sidebar_label: GET Listar series
---

# Listar series

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/item-lots</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista las **series** de productos (una por unidad, con su número de serie, almacén y si sigue disponible).

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador consulta todos los almacenes (o el que indique en `warehouse_id`); un vendedor solo el almacén de **su establecimiento**: si pide otro almacén responde `403`.

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`.

**Parámetros de la URL (query):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `item_id` | integer | No | Producto. |
| `warehouse_id` | integer | No | Almacén. Un vendedor solo el suyo. |
| `available` | 0 / 1 | No | `1` = solo disponibles; `0` = solo vendidas o devueltas. |
| `search` | string | No | Coincidencia parcial en el número de serie. |
| `limit / cursor` | integer / string | No | Paginación por cursor (`limit` de 1 a 100, por defecto 15). |

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

Cada serie trae `origin` `{type, id}`: el documento con el que ingresó (p. ej. `purchase`).

**Errores:**
- `403` si un vendedor pide un almacén que no es el de su establecimiento.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `item_id` | query | sí | `1` | Producto. |
| `available` | query | sí | `1` | Solo disponibles. |
| `search` | query | no |  | Número de serie. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Series

```json
{
  "success": true,
  "data": [
    {
      "id": 880,
      "series": "IMEI356938035643809",
      "date": "2026-10-20",
      "state": "Activo",
      "available": true,
      "item": {
        "id": 41,
        "internal_id": "CEL-X10",
        "description": "CELULAR X10",
        "unit_type_id": "NIU"
      },
      "warehouse": {
        "id": 3,
        "description": "Almacén - Tienda Centro"
      },
      "origin": {
        "type": "purchase",
        "id": 790
      },
      "created_at": "2026-10-20 15:30:12"
    }
  ],
  "pagination": {
    "next_cursor": "eyJpZCI6MTUsIl9wb2ludHNUb05leHRJdGVtcyI6dHJ1ZX0",
    "has_more": true
  }
}
```

### 403 — Otro almacén

```json
{
  "success": false,
  "message": "Solo puedes consultar el almacén de tu establecimiento."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/item-lots"></div>
