---
title: Editar transportista
description: "Edita un registro."
sidebar_position: 14
sidebar_label: PUT Editar transportista
---

# Editar transportista

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/dispatchers/{dispatcher_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Edita un registro. Acepta `PUT` o `PATCH`; la edición es **parcial** (lo que no envíes se conserva).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Campos: los mismos de *Crear*. Solo un registro puede tener `is_default: true`: al marcar uno como predeterminado, los demás se desmarcan.

**Errores:** `422` (p. ej. número/placa ya usado por otro registro); `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `dispatcher_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "number_mtc": "1512345CNG",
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
    "id": 1,
    "identity_document_type_id": "6",
    "number": "20512345678",
    "name": "TRANSPORTES RAPIDOS S.A.C.",
    "address": "AV. ARGENTINA 2450, CALLAO",
    "number_mtc": "1512345CNG",
    "is_default": true,
    "is_active": true
  },
  "message": "Transportista editado con éxito"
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

<div class="docs-try" data-method="put" data-path="/api/dispatchers/{dispatcher_id}"></div>
