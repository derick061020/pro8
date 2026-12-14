---
title: Listar consignados (paginado)
description: "Lista paginada de consignados (personas que reciben la mercadería en nombre del cliente)."
sidebar_position: 1
sidebar_label: GET Listar consignados (paginado)
---

# Listar consignados (paginado)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/consigneds/records</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Lista paginada de consignados (personas que reciben la mercadería en nombre del cliente).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** listado **paginado por página** `{data[], links: {first, last, prev, next}, meta: {current_page, last_page, per_page, total, ...}}`. Usa el query param `page` para avanzar.

**Reglas:**
- Para la lista completa sin paginar usa *Todos los consignados*.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `page` | query | no | `1` | Número de página. |

## Respuestas

### 200 — Consignados

```json
{
  "data": [
    {
      "id": 3,
      "identity_document_type_id": "1",
      "number": "45678912",
      "name": "ROSA HUAMAN TORRES",
      "telephone": "987111222",
      "created_at": "2026-11-07 10:15:00",
      "updated_at": "2026-11-07 10:15:00"
    }
  ],
  "links": {
    "first": "https://empresa.dominio/api/consigneds/records?page=1",
    "last": "https://empresa.dominio/api/consigneds/records?page=1",
    "prev": null,
    "next": null
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "path": "https://empresa.dominio/api/consigneds/records",
    "per_page": 20,
    "to": 1,
    "total": 1
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/consigneds/records"></div>
