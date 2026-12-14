---
title: Ver serie
description: "Devuelve una serie con su último correlativo configurado (correlative) y si ya está en uso."
sidebar_position: 2
sidebar_label: GET Ver serie
---

# Ver serie

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/series/{series_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve una serie con su último correlativo configurado (`correlative`) y si ya está en uso.

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Errores:** `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `series_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 12,
    "establishment_id": 1,
    "document_type_id": "01",
    "number": "F002",
    "contingency": false,
    "dedicated": false,
    "in_use": false,
    "series_device_group_id": null,
    "group_name": null,
    "category": "invoice",
    "document_type_description": "Factura electrónica",
    "correlative": 150
  }
}
```

### 404 — No existe

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/series/{series_id}"></div>
