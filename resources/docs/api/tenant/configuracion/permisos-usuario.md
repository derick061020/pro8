---
title: Permisos de un usuario
description: "Permisos del usuario"
sidebar_position: 6
sidebar_label: GET Permisos de un usuario
---

# Permisos de un usuario

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/user-permissions/{user_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Permisos del usuario: módulos y submódulos del panel, permisos de pagos, de compras y otros (editar comprobantes, recrear, envío por resumen).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

**Errores:**
- Si el id no existe responde **HTTP 404** con `success: false` y `message` `Registro no encontrado.`

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `user_id` | ruta | sí | `2` |  |

## Respuestas

### 200 — Permisos

```json
{
  "other_permissions": {
    "permission_edit_cpe": false,
    "recreate_documents": false,
    "permission_force_send_by_summary": false
  },
  "payments": {
    "create_payment": true,
    "delete_payment": false
  },
  "purchases": {
    "edit_purchase": false,
    "annular_purchase": false,
    "delete_purchase": false
  },
  "modules": [
    {
      "id": 1,
      "value": "documents",
      "description": "Ventas",
      "levels": [
        {
          "id": 1,
          "value": "new_document",
          "description": "Nuevo comprobante"
        }
      ]
    }
  ]
}
```

### 404 — Id inexistente

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/user-permissions/{user_id}"></div>
