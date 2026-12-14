---
title: Listar vehículos
description: "Lista vehículos."
sidebar_position: 6
sidebar_label: GET Listar vehículos
---

# Listar vehículos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/transports</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista vehículos.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `search` | query | no |  | Busca por placa, marca o modelo. |
| `is_active` | query | no | `1` | `1` solo activos, `0` solo inactivos. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Listado

```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "plate_number": "ABC123",
      "model": "NPR",
      "brand": "ISUZU",
      "tuc": "15M21028954E",
      "is_default": true,
      "is_active": true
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

<div class="docs-try" data-method="get" data-path="/api/transports"></div>
