---
title: Editar vehículo
description: "Edita un registro."
sidebar_position: 9
sidebar_label: PUT Editar vehículo
---

# Editar vehículo

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/transports/{transport_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Edita un registro. Acepta `PUT` o `PATCH`; la edición es **parcial** (lo que no envíes se conserva).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Campos: los mismos de *Crear*. Solo un registro puede tener `is_default: true`: al marcar uno como predeterminado, los demás se desmarcan.

**Errores:** `422` (p. ej. número/placa ya usado por otro registro); `404`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `transport_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "tuc": "15M21028954E",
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
    "id": 2,
    "plate_number": "ABC123",
    "model": "NPR",
    "brand": "ISUZU",
    "tuc": "15M21028954E",
    "is_default": true,
    "is_active": true
  },
  "message": "Vehículo editado con éxito"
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

<div class="docs-try" data-method="put" data-path="/api/transports/{transport_id}"></div>
