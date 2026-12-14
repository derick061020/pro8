---
title: Editar método de gasto
description: "Edita un registro."
sidebar_position: 14
sidebar_label: PUT Editar método de gasto
---

# Editar método de gasto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/expense-method-types/{expense_method_type_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Edita un registro. Acepta `PUT` o `PATCH`; la edición es **parcial** (lo que no envíes se conserva).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Campos: los mismos de *Crear*.

**Errores:** `422`; `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `expense_method_type_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "description": "TRANSFERENCIA BANCARIA",
  "has_card": false
}
```

## Respuestas

### 200 — Editado

```json
{
  "success": true,
  "data": {
    "id": 1,
    "description": "CAJA GENERAL",
    "has_card": false
  },
  "message": "Método de gasto editado con éxito"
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

<div class="docs-try" data-method="put" data-path="/api/expense-method-types/{expense_method_type_id}"></div>
