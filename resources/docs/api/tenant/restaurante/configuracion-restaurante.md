---
title: Configuración del restaurante
description: "Devuelve la configuración del módulo de restaurante (menús habilitados, ambientes y cantidad de mesas, permisos de cierre de mesa, impresión...) y datos de conexión (info"
sidebar_position: 3
sidebar_label: GET Configuración del restaurante
---

# Configuración del restaurante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/configurations</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve la configuración del módulo de restaurante (menús habilitados, ambientes y cantidad de mesas, permisos de cierre de mesa, impresión...) y datos de conexión (`info`: RUC, correo y tipo del usuario, servidor de tiempo real).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

## Respuestas

### 200 — Configuración

```json
{
  "success": true,
  "data": {
    "menu_pos": true,
    "menu_order": true,
    "menu_tables": true,
    "menu_bar": false,
    "menu_kitchen": true,
    "first_menu": "tables",
    "tables_quantity": 12,
    "tables_quantity_environment_2": 6,
    "tables_quantity_environment_3": 0,
    "tables_quantity_environment_4": 0,
    "enabled_environment_1": true,
    "enabled_environment_2": true,
    "enabled_environment_3": false,
    "enabled_environment_4": false
  },
  "info": {
    "ruc": "20601234567",
    "userEmail": "carlos@empresa.com",
    "socketServer": "https://socket.dominio",
    "userType": "seller"
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/configurations"></div>
