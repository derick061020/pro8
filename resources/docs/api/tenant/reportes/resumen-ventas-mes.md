---
title: Resumen de ventas del mes
description: "Devuelve los totales de ventas del mes actual (comprobantes y notas de venta) y los datos de su gráfico."
sidebar_position: 4
sidebar_label: GET Resumen de ventas del mes
---

# Resumen de ventas del mes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/report</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve los totales de ventas del **mes actual** (comprobantes y notas de venta) y los datos de su gráfico.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{data: ...}` sin campo `success`. `data.general` contiene `totals` y `graph`.

**Reglas:**
- No recibe filtros: siempre es el mes en curso y el establecimiento principal (id 1).

## Respuestas

### 200 — Resumen

```json
{
  "data": {
    "general": {
      "totals": {
        "total_documents": "1520.40",
        "total_sale_notes": "380.00",
        "total": "2050.40"
      },
      "graph": {
        "labels": [
          "01",
          "02",
          "03"
        ],
        "datasets": [
          {
            "label": "Total notas de venta",
            "data": [
              120.0,
              80.0,
              180.0
            ],
            "backgroundColor": "rgba(254, 0, 108, .1)",
            "borderColor": "rgb(254, 0, 108)",
            "borderWidth": 2,
            "fill": true,
            "lineTension": 0.3,
            "pointRadius": 1
          }
        ]
      }
    }
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/report"></div>
