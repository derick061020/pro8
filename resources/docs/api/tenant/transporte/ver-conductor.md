---
title: Ver conductor
description: "Devuelve un registro."
sidebar_position: 2
sidebar_label: GET Ver conductor
---

# Ver conductor

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/drivers/{driver_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve un registro.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Errores:** `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `driver_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 3,
    "identity_document_type_id": "1",
    "number": "45678912",
    "name": "PEDRO QUISPE MAMANI",
    "license": "Q45678912",
    "telephone": "987654321",
    "is_default": true,
    "is_active": true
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

<div class="docs-try" data-method="get" data-path="/api/drivers/{driver_id}"></div>
