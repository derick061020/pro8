---
title: Catálogos de guías
description: "Catálogos activos para emitir guías"
sidebar_position: 11
sidebar_label: GET Catálogos de guías
---

# Catálogos de guías

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/dispatches/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogos activos para emitir guías: motivos de traslado, modos de transporte, unidades de peso (`KGM`, `TNE`), tipos de documento relacionado, direcciones de partida, transportistas, vehículos y conductores.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

Equivale a *Catálogos de guías (ruta alternativa)*.

## Respuestas

### 200 — Catálogos

```json
{
  "success": true,
  "data": {
    "transfer_reason_types": [
      {
        "id": "01",
        "description": "Venta"
      },
      {
        "id": "04",
        "description": "Traslado entre establecimientos de la misma empresa"
      }
    ],
    "transport_mode_types": [
      {
        "id": "01",
        "description": "Transporte público"
      },
      {
        "id": "02",
        "description": "Transporte privado"
      }
    ],
    "unit_types": [
      {
        "id": "KGM",
        "description": "Kilogramos"
      },
      {
        "id": "TNE",
        "description": "Toneladas"
      }
    ],
    "related_document_types": [
      {
        "id": "01",
        "description": "Factura"
      },
      {
        "id": "03",
        "description": "Boleta de venta"
      }
    ],
    "origin_addresses": [
      {
        "id": 1,
        "establishment_id": 1,
        "establishment_code": "0000",
        "address": "Av. Los Olivos 100, Lima",
        "location_id": [
          "15",
          "1501",
          "150101"
        ],
        "is_default": true
      }
    ],
    "dispatchers": [
      {
        "id": 1,
        "identity_document_type_id": "6",
        "number": "20601234567",
        "name": "TRANSPORTES RAPIDOS S.A.C.",
        "number_mtc": "1534567CNG",
        "is_default": true
      }
    ],
    "transports": [
      {
        "id": 1,
        "plate_number": "ABC123",
        "model": "HILUX",
        "brand": "TOYOTA",
        "tuc": null,
        "is_default": true
      }
    ],
    "drivers": [
      {
        "id": 1,
        "identity_document_type_id": "1",
        "number": "40000000",
        "name": "CARLOS RAMOS LUNA",
        "license": "Q40000000",
        "telephone": "987654321"
      }
    ]
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/dispatches/tables"></div>
