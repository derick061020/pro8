---
title: Listar devoluciones
description: "Lista las devoluciones (salidas de mercadería del almacén con un motivo, por ejemplo la devolución a un proveedor), de la más reciente a la más antigua."
sidebar_position: 14
sidebar_label: GET Listar devoluciones
---

# Listar devoluciones

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/inventory/devolutions</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista las devoluciones (salidas de mercadería del almacén con un motivo, por ejemplo la devolución a un proveedor), de la más reciente a la más antigua.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`.

**Parámetros de la URL (query):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `establishment_id` | integer | No | Establecimiento. |
| `devolution_reason_id` | integer | No | Motivo. |
| `item_id` | integer | No | Devoluciones que incluyen ese producto. |
| `date_start / date_end` | YYYY-MM-DD | No | Rango por fecha de la devolución. |
| `limit / cursor` | integer / string | No | Paginación por cursor (`limit` de 1 a 100, por defecto 15). |

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

**Errores:**
- `422` si las fechas no son válidas.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `date_start` | query | sí | `2026-11-01` | Desde. |
| `date_end` | query | sí | `2026-11-30` | Hasta. |
| `item_id` | query | no | `1` | Producto. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Devoluciones

```json
{
  "success": true,
  "data": [
    {
      "id": 31,
      "number": "DV-31",
      "external_id": "6b0d3c2e-8a4f-4b7a-9f51-2c1e7d9a0b44",
      "date_of_issue": "2026-11-07",
      "time_of_issue": "10:15:00",
      "state_type_id": "01",
      "establishment": {
        "id": 1,
        "description": "Tienda Centro"
      },
      "warehouse": {
        "id": 3,
        "description": "Almacén - Tienda Centro"
      },
      "devolution_reason": {
        "id": 2,
        "description": "Productos dañados"
      },
      "observation": "Devolución al proveedor DISTRIBUIDORA LIMA SAC, guía 0001-552",
      "user": {
        "id": 7,
        "name": "JUAN PEREZ"
      },
      "total_quantity": 4.0,
      "created_at": "2026-11-07 10:15:03",
      "items": [
        {
          "id": 52,
          "item_id": 15,
          "description": "GASEOSA 500 ML",
          "internal_id": "P0015",
          "unit_type_id": "NIU",
          "quantity": 4.0,
          "series": [],
          "lots": []
        }
      ]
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

<div class="docs-try" data-method="get" data-path="/api/inventory/devolutions"></div>
