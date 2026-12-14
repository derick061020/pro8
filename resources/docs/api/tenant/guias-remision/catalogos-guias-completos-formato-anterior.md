---
title: Catálogos de guías completos (formato anterior)
description: "Catálogos de guías en el formato anterior"
sidebar_position: 13
sidebar_label: GET Catálogos de guías completos (formato anterior)
---

# Catálogos de guías completos (formato anterior)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/dispatches/tables-legacy</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogos de guías en el formato anterior: establecimientos, direcciones de partida, modos de transporte, motivos de traslado, unidades, transportistas, vehículos y conductores. Los catálogos de establecimientos, modos, motivos y unidades se devuelven con todas sus columnas. Para integraciones nuevas usa *Catálogos de guías*.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

## Respuestas

### 200 — Catálogos

```json
{
  "establishments": [
    {
      "id": 1,
      "description": "Oficina Principal",
      "country_id": "PE",
      "department_id": "15",
      "province_id": "1501",
      "district_id": "150101",
      "address": "Av. Los Olivos 100, Lima",
      "email": "ventas@miempresa.pe",
      "telephone": "014445566",
      "code": "0000"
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
      "is_default": 1,
      "is_active": 1
    }
  ],
  "transportModeTypes": [
    {
      "id": "01",
      "active": 1,
      "description": "Transporte público"
    },
    {
      "id": "02",
      "active": 1,
      "description": "Transporte privado"
    }
  ],
  "transferReasonTypes": [
    {
      "id": "01",
      "active": 1,
      "description": "Venta"
    }
  ],
  "unitTypes": [
    {
      "id": "KGM",
      "active": 1,
      "symbol": null,
      "description": "Kilogramos"
    }
  ],
  "dispatchers": [
    {
      "id": 1,
      "identity_document_type_id": "6",
      "number": "20601234567",
      "name": "TRANSPORTES RAPIDOS S.A.C.",
      "number_mtc": "1534567CNG",
      "is_default": 1
    }
  ],
  "transports": [
    {
      "id": 1,
      "plate_number": "ABC123",
      "model": "HILUX",
      "brand": "TOYOTA",
      "is_default": 1,
      "tuc": null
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
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/dispatches/tables-legacy"></div>
