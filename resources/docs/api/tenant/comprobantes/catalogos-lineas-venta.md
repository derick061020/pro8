---
title: Catálogos para las líneas de venta
description: "Catálogos para armar las líneas de un comprobante"
sidebar_position: 8
sidebar_label: GET Catálogos para las líneas de venta
---

# Catálogos para las líneas de venta

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/documents/tables-sale-detail</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogos para armar las líneas de un comprobante: tipos de afectación IGV activos, tipos de comprobante de venta y tipos de descuento por línea.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

## Respuestas

### 200 — Catálogos

```json
{
  "affectation_igv_types": [
    {
      "id": "10",
      "active": 1,
      "exportation": 0,
      "free": 0,
      "description": "Gravado - Operación Onerosa"
    },
    {
      "id": "20",
      "active": 1,
      "exportation": 0,
      "free": 0,
      "description": "Exonerado - Operación Onerosa"
    }
  ],
  "document_types": [
    {
      "id": "01",
      "description": "FACTURA ELECTRÓNICA"
    },
    {
      "id": "03",
      "description": "BOLETA DE VENTA ELECTRÓNICA"
    },
    {
      "id": "80",
      "description": "NOTA DE VENTA"
    }
  ],
  "item_discount_types": [
    {
      "id": "00",
      "active": 1,
      "base": 1,
      "level": "item",
      "type": "discount",
      "description": "Descuentos que afectan la base imponible del IGV/IVAP"
    },
    {
      "id": "01",
      "active": 1,
      "base": 0,
      "level": "item",
      "type": "discount",
      "description": "Descuentos que no afectan la base imponible del IGV/IVAP"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/documents/tables-sale-detail"></div>
