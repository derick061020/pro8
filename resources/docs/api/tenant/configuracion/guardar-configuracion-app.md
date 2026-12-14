---
title: Guardar configuración de la app
description: "Actualiza las opciones de la app de ventas."
sidebar_position: 3
sidebar_label: POST Guardar configuración de la app
---

# Guardar configuración de la app

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/app-configurations</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Actualiza las opciones de la app de ventas.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `show_image_item` | boolean | Sí | Mostrar imágenes de productos. |
| `print_format_pdf` | string | No | Formato de impresión del PDF: `ticket`, `ticket_58`, `a4`, `a5`. |
| `direct_print` | boolean | No | Imprimir directamente al emitir. |

**Reglas:**
- Solo cambian esos tres campos; los colores y el modo se configuran desde el panel.

**Errores:**
- Validación: `422` con `{success: false, message: {campo: [mensajes]}}`.

## Cuerpo

`Content-Type: application/json`

```json
{
  "show_image_item": true,
  "print_format_pdf": "ticket",
  "direct_print": false
}
```

## Respuestas

### 200 — Guardado

```json
{
  "success": true,
  "message": "Configuración actualizada",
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

<div class="docs-try" data-method="post" data-path="/api/app-configurations"></div>
