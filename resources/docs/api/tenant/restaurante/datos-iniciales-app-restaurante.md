---
title: Datos iniciales de la app de restaurante
description: "Devuelve los datos del usuario y de la empresa necesarios al iniciar la app"
sidebar_position: 2
sidebar_label: GET Datos iniciales de la app de restaurante
---

# Datos iniciales de la app de restaurante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/restaurant/initial-data</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve los datos del usuario y de la empresa necesarios al iniciar la app: establecimiento y serie por defecto, rol de restaurante, RUC, logo (URL y base64), datos de contacto del establecimiento, configuración de la app y si el usuario puede editar precios.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. Los campos van en la raíz de la respuesta (no dentro de `data`). `token` es el mismo token del usuario autenticado.

## Respuestas

### 200 — Datos

```json
{
  "success": true,
  "name": "CARLOS RAMOS",
  "email": "carlos@empresa.com",
  "establishment_id": 1,
  "seriedefault": 3,
  "token": "",
  "restaurant_role_id": 2,
  "restaurant_role_code": "MOZO",
  "ruc": "20601234567",
  "app_logo": "logo_20601234567.png",
  "app_logo_base64": "",
  "company": {
    "name": "RESTAURANTE EL BUEN SABOR S.A.C.",
    "address": "LIMA, LIMA, MIRAFLORES, AV. LARCO 123",
    "phone": "01 4455667",
    "email": "ventas@empresa.com",
    "enable_list_product": true,
    "qr_api_enable_ws": false,
    "qr_api_url_ws": null,
    "qr_api_key_ws": null,
    "url_logo": "https://empresa.dominio/storage/uploads/logos/logo_20601234567.png",
    "logo_base64": "data:image/png;base64,iVBORw0KGgo...",
    "is_business_turn_tap": 0
  },
  "app_configuration": {
    "print_format_pdf": "ticket"
  },
  "permission_edit_item_prices": false,
  "sellerId": 5
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/restaurant/initial-data"></div>
