---
title: Configuración inicial de la app
description: "Estilos, módulos permitidos al usuario del token, tipos de comprobante del punto de venta, logos y datos del usuario."
sidebar_position: 4
sidebar_label: GET Configuración inicial de la app
---

# Configuración inicial de la app

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/app-configurations/initial-settings</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Estilos, módulos permitidos al usuario del token, tipos de comprobante del punto de venta, logos y datos del usuario.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

## Respuestas

### 200 — Inicial

```json
{
  "style_settings": {
    "app_mode": "default",
    "theme_color": "blue",
    "card_color": "unicolor",
    "header_waves": true,
    "style_theme_content": ":root{--primary:#020F3C}",
    "style_card_content": ".card{}"
  },
  "permissions": [
    {
      "id": 1,
      "value": "pos",
      "description": "Punto de venta"
    }
  ],
  "generals": {
    "pos_document_types": [
      {
        "document_type_id": "01",
        "module": "invoice"
      },
      {
        "document_type_id": "03",
        "module": "invoice-ticket"
      },
      {
        "document_type_id": "80",
        "module": "sale-note"
      }
    ],
    "app_logo": "https://empresa.dominio/storage/uploads/logos/app_logo.png",
    "app_logo_dark": null,
    "user_data": {
      "type": "seller",
      "establishment_id": 1,
      "establishment": {
        "id": 1,
        "description": "Oficina Principal",
        "country_id": "PE",
        "department_id": "15",
        "province_id": "1501",
        "district_id": "150101",
        "address": "AV. PRINCIPAL 123",
        "email": "ventas@miempresa.pe",
        "telephone": "014567890",
        "code": "0000",
        "customer_id": null
      }
    }
  },
  "multi_user_enabled": false
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/app-configurations/initial-settings"></div>
