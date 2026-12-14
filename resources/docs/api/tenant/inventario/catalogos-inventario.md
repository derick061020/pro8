---
title: Catálogos de inventario
description: "Devuelve los almacenes (con is_current = almacén del establecimiento del usuario), los motivos de ajuste manual (adjust_reasons, con type input u output) y si la empresa controla stock (stock_control)."
sidebar_position: 4
sidebar_label: GET Catálogos de inventario
---

# Catálogos de inventario

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/inventory/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve los almacenes (con `is_current` = almacén del establecimiento del usuario), los motivos de ajuste manual (`adjust_reasons`, con `type` `input` u `output`) y si la empresa controla stock (`stock_control`).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

## Respuestas

### 200 — Catálogos

```json
{
  "success": true,
  "data": {
    "warehouses": [
      {
        "id": 1,
        "description": "Almacén - Oficina Principal",
        "establishment_id": 1,
        "establishment_description": "Oficina Principal",
        "is_current": true
      },
      {
        "id": 2,
        "description": "Almacén - Sucursal Norte",
        "establishment_id": 2,
        "establishment_description": "Sucursal Norte",
        "is_current": false
      }
    ],
    "adjust_reasons": [
      {
        "id": "05",
        "name": "Donación",
        "type": "input"
      },
      {
        "id": "13",
        "name": "Robo",
        "type": "output"
      }
    ],
    "stock_control": true
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/inventory/tables"></div>
