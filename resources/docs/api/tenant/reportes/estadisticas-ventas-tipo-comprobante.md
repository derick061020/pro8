---
title: Estadísticas de ventas por tipo de comprobante
description: "Devuelve cantidades por tipo (facturas, boletas, notas de crédito y débito, notas de venta) y el total vendido del rango."
sidebar_position: 5
sidebar_label: GET Estadísticas de ventas por tipo de comprobante
---

# Estadísticas de ventas por tipo de comprobante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/stats/{report_date_start}/{report_date_end}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve cantidades por tipo (facturas, boletas, notas de crédito y débito, notas de venta) y el total vendido del rango. Las notas de crédito restan del total; solo cuentan comprobantes aceptados.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). Un vendedor solo ve sus propias ventas.

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `startDate` | date | Sí | Fecha inicial `YYYY-MM-DD`. |
| `endDate` | date | Sí | Fecha final `YYYY-MM-DD`. |

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `report_date_start` | ruta | sí | `2026-11-01` |  |
| `report_date_end` | ruta | sí | `2026-11-30` |  |

## Respuestas

### 200 — Estadísticas

```json
{
  "total": 1900.4,
  "count": 57,
  "facturas": 12,
  "boletas": 33,
  "notasCredito": 1,
  "notasDebito": 0,
  "notasVenta": 11
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/stats/{report_date_start}/{report_date_end}"></div>
