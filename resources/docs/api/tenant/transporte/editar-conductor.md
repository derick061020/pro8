---
title: Editar conductor
description: "Edita un registro."
sidebar_position: 4
sidebar_label: PUT Editar conductor
---

# Editar conductor

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/drivers/{driver_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Edita un registro. Acepta `PUT` o `PATCH`; la edición es **parcial** (lo que no envíes se conserva).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Campos: los mismos de *Crear*. Solo un registro puede tener `is_default: true`: al marcar uno como predeterminado, los demás se desmarcan.

**Errores:** `422` (p. ej. número/placa ya usado por otro registro); `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `driver_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "telephone": "987654321",
  "is_default": true,
  "is_active": true
}
```

## Respuestas

### 200 — Editado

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
  },
  "message": "Conductor editado con éxito"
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

<div class="docs-try" data-method="put" data-path="/api/drivers/{driver_id}"></div>
