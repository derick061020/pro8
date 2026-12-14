---
title: Catálogos para consignados
description: "Tipos de documento de identidad, países y ubigeos para el formulario de consignado."
sidebar_position: 8
sidebar_label: GET Catálogos para consignados
---

# Catálogos para consignados

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/consigneds/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Tipos de documento de identidad, países y ubigeos para el formulario de consignado.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

## Respuestas

### 200 — Catálogos

```json
{
  "identity_document_types": [
    {
      "id": "1",
      "active": 1,
      "description": "DNI"
    },
    {
      "id": "6",
      "active": 1,
      "description": "RUC"
    }
  ],
  "countries": [
    {
      "id": "PE",
      "active": 1,
      "description": "PERU"
    }
  ],
  "locations": [
    {
      "value": "15",
      "label": "LIMA",
      "children": [
        {
          "value": "1501",
          "label": "LIMA",
          "children": [
            {
              "value": "150101",
              "label": "LIMA (150101)"
            }
          ]
        }
      ]
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/consigneds/tables"></div>
