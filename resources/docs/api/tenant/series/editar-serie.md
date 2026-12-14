---
title: Editar serie
description: "Edita una serie."
sidebar_position: 4
sidebar_label: PUT Editar serie
---

# Editar serie

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/series/{series_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Edita una serie. Acepta `PUT` o `PATCH`; la edición es **parcial** (lo que no envíes se conserva).

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

Campos: los mismos de *Crear serie*.

**Errores:**
- `409` si la serie ya tiene comprobantes y se intenta cambiar `number`, `document_type_id` o `correlative`.
- `409` si la nueva serie ya existe para ese tipo de documento.
- `422` por formato inválido; `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `series_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "correlative": 200,
  "dedicated": true
}
```

## Respuestas

### 200 — Editada

```json
{
  "success": true,
  "data": {
    "id": 12,
    "establishment_id": 1,
    "document_type_id": "01",
    "number": "F002",
    "contingency": false,
    "dedicated": true,
    "in_use": false,
    "series_device_group_id": null,
    "group_name": null,
    "category": "invoice",
    "document_type_description": "Factura electrónica",
    "correlative": 200
  },
  "message": "Serie editada con éxito"
}
```

### 409 — Serie en uso

```json
{
  "success": false,
  "message": "La serie ya tiene comprobantes emitidos: no se puede cambiar su número ni su tipo de documento."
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

<div class="docs-try" data-method="put" data-path="/api/series/{series_id}"></div>
