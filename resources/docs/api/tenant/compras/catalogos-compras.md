---
title: Catálogos de compras
description: "Tipos de documento permitidos al registrar una compra."
sidebar_position: 11
sidebar_label: GET Catálogos de compras
---

# Catálogos de compras

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/purchases/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Tipos de documento permitidos al registrar una compra.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Respuestas

### 200 — Catálogos

```json
{
  "document_types_invoice": [
    {
      "id": "01",
      "description": "FACTURA ELECTRÓNICA"
    },
    {
      "id": "03",
      "description": "BOLETA DE VENTA ELECTRÓNICA"
    },
    {
      "id": "GU75",
      "description": "GUÍA"
    },
    {
      "id": "NE76",
      "description": "NOTA DE ENTRADA"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/purchases/tables"></div>
