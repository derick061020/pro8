---
title: Ver almacén
description: "Devuelve un almacén."
sidebar_position: 2
sidebar_label: GET Ver almacén
---

# Ver almacén

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/warehouses/{warehouse_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve un almacén.

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Errores:** `404` si no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `warehouse_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Detalle

```json
{
  "success": true,
  "data": {
    "id": 1,
    "description": "Almacén - Oficina Principal",
    "establishment_id": 1,
    "establishment_description": "Oficina Principal"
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

<div class="docs-try" data-method="get" data-path="/api/warehouses/{warehouse_id}"></div>
