---
title: Configuración de la app
description: "Configuración visual y de impresión de la app de ventas."
sidebar_position: 2
sidebar_label: GET Configuración de la app
---

# Configuración de la app

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/app-configurations/record</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Configuración visual y de impresión de la app de ventas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Devuelve `{data: {...}}`.

## Respuestas

### 200 — Configuración

```json
{
  "data": {
    "id": 1,
    "show_image_item": true,
    "print_format_pdf": "ticket",
    "theme_color": "blue",
    "card_color": "unicolor",
    "header_waves": true,
    "app_mode": "default",
    "direct_print": false,
    "has_igv_31556": false,
    "igv_31556_percentage": 0.1,
    "direct_send_documents_whatsapp": false,
    "primary_color": "#020F3C"
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/app-configurations/record"></div>
