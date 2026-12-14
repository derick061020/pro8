---
title: Opciones web (consignados)
description: "Indica si la empresa trabaja con consignados en las direcciones de sus clientes (sección [Consignaciones, placas, e-commerce y Vendeya](/docs/api/tenant/consignaciones-ecommerce))."
sidebar_position: 5
sidebar_label: GET Opciones web (consignados)
---

# Opciones web (consignados)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/configuration-web</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Indica si la empresa trabaja con consignados en las direcciones de sus clientes (sección [Consignaciones, placas, e-commerce y Vendeya](/docs/api/tenant/consignaciones-ecommerce)).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

## Respuestas

### 200 — Opciones

```json
{
  "success": true,
  "data": {
    "enable_consigned": true
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/configuration-web"></div>
