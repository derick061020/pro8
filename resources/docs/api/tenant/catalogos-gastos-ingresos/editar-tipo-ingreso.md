---
title: Editar tipo de ingreso
description: "Edita un registro."
sidebar_position: 24
sidebar_label: PUT Editar tipo de ingreso
---

# Editar tipo de ingreso

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/income-types/{income_type_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Edita un registro. Acepta `PUT` o `PATCH`; la edición es **parcial** (lo que no envíes se conserva).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Campos: los mismos de *Crear*.

**Errores:** `422`; `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `income_type_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "description": "Préstamo recibido"
}
```

## Respuestas

### 200 — Editado

```json
{
  "success": true,
  "data": {
    "id": 1,
    "description": "Otros ingresos"
  },
  "message": "Tipo de ingreso editado con éxito"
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

<div class="docs-try" data-method="put" data-path="/api/income-types/{income_type_id}"></div>
