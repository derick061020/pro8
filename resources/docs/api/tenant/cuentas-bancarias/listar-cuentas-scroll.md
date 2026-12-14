---
title: Listar cuentas (scroll)
description: "Lista las cuentas bancarias / billeteras con paginación por cursor, de la más reciente a la más antigua."
sidebar_position: 6
sidebar_label: GET Listar cuentas (scroll)
---

# Listar cuentas (scroll)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/bank-accounts/records-scroll</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista las cuentas bancarias / billeteras con paginación por cursor, de la más reciente a la más antigua.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`.

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no |  | Busca por descripción, número, CCI o nombre del banco. |
| `show_in_documents` | query | no | `true` | `true` solo las que se imprimen en los comprobantes, `false` las que no. |
| `status` | query | no | `1` | `1` activas, `0` inactivas. |
| `establishment_id` | query | no | `1` | Filtra por establecimiento. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Listado

```json
{
  "success": true,
  "data": [
    {
      "id": 3,
      "bank_id": 2,
      "bank_description": "BANCO DE CREDITO DEL PERU",
      "description": "BCP SOLES",
      "number": "191-12345678-0-12",
      "cci": "00219100123456780122",
      "currency_type_id": "PEN",
      "currency_type_description": "Soles",
      "status": 1,
      "initial_balance": 0.0,
      "show_in_documents": true,
      "establishment_id": null,
      "establishment_description": null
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

<div class="docs-try" data-method="get" data-path="/api/bank-accounts/records-scroll"></div>
