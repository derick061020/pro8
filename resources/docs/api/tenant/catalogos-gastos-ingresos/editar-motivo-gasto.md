---
title: Editar motivo de gasto
description: "Edita un registro."
sidebar_position: 4
sidebar_label: PUT Editar motivo de gasto
---

# Editar motivo de gasto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/expense-reasons/{expense_reason_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Edita un registro. Acepta `PUT` o `PATCH`; la edición es **parcial** (lo que no envíes se conserva).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Campos: los mismos de *Crear*.

**Errores:** `422`; `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `expense_reason_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "description": "Servicios"
}
```

## Respuestas

### 200 — Editado

```json
{
  "success": true,
  "data": {
    "id": 2,
    "description": "Servicios"
  },
  "message": "Motivo de gasto editado con éxito"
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

<div class="docs-try" data-method="put" data-path="/api/expense-reasons/{expense_reason_id}"></div>
