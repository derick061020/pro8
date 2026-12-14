---
title: Configuración de envío por WhatsApp (QR)
description: "Devuelve la configuración del envío de comprobantes por WhatsApp vinculado por QR"
sidebar_position: 18
sidebar_label: GET Configuración de envío por WhatsApp (QR)
---

# Configuración de envío por WhatsApp (QR)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/record/qrapi</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve la configuración del envío de comprobantes por WhatsApp vinculado por QR: si está habilitado, formato del PDF que se comparte, instancia y número conectado, estado de la conexión y consumo de mensajes del plan.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

## Respuestas

### 200 — Configuración

```json
{
  "qr_api_enable_ws": true,
  "qr_api_use_bot_instance": false,
  "qr_api_pdf_format": "ticket",
  "qr_api_instance": "empresa_20123456789",
  "qr_api_instance_adopted": false,
  "qr_api_connected_phone": "51987654321",
  "qr_api_profile_name": "Mi Empresa",
  "qr_api_connection_state": "open",
  "qr_api_provider": "evolution",
  "qr_api_waha_server_key": null,
  "evolution_instance": null,
  "evolution_instance_adopted": false,
  "evolution_use_qr_api_instance": false,
  "evolution_connected_phone": null,
  "evolution_provider": "evolution",
  "evolution_waha_server_key": null,
  "whatsapp_messages_used": 12,
  "whatsapp_messages_limit": 500,
  "whatsapp_messages_unlimited": false
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/record/qrapi"></div>
