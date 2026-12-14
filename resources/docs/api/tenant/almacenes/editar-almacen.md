---
title: Editar almacén
description: "Cambia el nombre del almacén."
sidebar_position: 4
sidebar_label: PUT Editar almacén
---

# Editar almacén

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--put">PUT</span> <code>/api/warehouses/{warehouse_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Cambia el nombre del almacén. Acepta `PUT` o `PATCH`. El establecimiento no se puede cambiar.

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `description` | string | Sí | Nuevo nombre. |

**Errores:** `404` si no existe; `422` si `description` viene vacío.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `warehouse_id` | ruta | sí | `1` |  |

## Cuerpo

`Content-Type: application/json`

```json
{
  "description": "Almacén central"
}
```

## Respuestas

### 200 — Editado

```json
{
  "success": true,
  "data": {
    "id": 1,
    "description": "Almacén central",
    "establishment_id": 1,
    "establishment_description": "Oficina Principal"
  },
  "message": "Almacén editado con éxito"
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

<div class="docs-try" data-method="put" data-path="/api/warehouses/{warehouse_id}"></div>
