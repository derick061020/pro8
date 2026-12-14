---
title: Ver plan
description: "Devuelve un plan con sus productos y totales."
sidebar_position: 3
sidebar_label: GET Ver plan
---

# Ver plan

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/subscriptions/plans/{subscription_plan_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve un plan con sus productos y totales.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `subscription_plan_id` | integer | Sí | Id del plan. |

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | integer | Id del plan. |
| `name / description` | string | Nombre y descripción. |
| `status` | boolean | `true` activo: se puede suscribir clientes. `false` inactivo. |
| `cat_period_id / period` | integer / objeto | Periodicidad del cobro `{id, code, name}`. |
| `unlimited` | boolean | `true` = sin fecha de fin: se cobra cada periodo hasta cancelar. |
| `quantity_period` | integer o null | Cantidad de cobros (periodos) del plan; `null` si es ilimitado. |
| `trial_days` | integer o null | Días de prueba gratis antes del primer cobro. |
| `total_taxed / total_exonerated / total_unaffected / total_igv / total_value / total` | number | Totales por periodo calculados por el servidor. |
| `items` | array | Productos del plan con sus importes calculados (`unit_value` sin IGV, `total` con IGV) y `apply_in_period`. |
| `subscriptions_count / can_delete` | integer / boolean | Suscripciones que usan el plan; con alguna, `can_delete` es `false`. |
| `checkout_url` | string | Página pública del plan para que el cliente se suscriba y pague en línea. |

**Errores:**
- `404` si el registro no existe.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `subscription_plan_id` | ruta | sí | `3` |  |

## Respuestas

### 200 — Plan

```json
{
  "success": true,
  "data": {
    "id": 3,
    "name": "Plan Mensual Gold",
    "description": "Acceso ilimitado al gimnasio y clases grupales",
    "status": true,
    "cat_period_id": 1,
    "period": {
      "id": 1,
      "code": "M",
      "name": "Mensual"
    },
    "unlimited": false,
    "quantity_period": 12,
    "trial_days": 7,
    "currency_type_id": "PEN",
    "total_taxed": 100.0,
    "total_exonerated": 0.0,
    "total_unaffected": 0.0,
    "total_igv": 18.0,
    "total_value": 100.0,
    "total": 118.0,
    "items": [
      {
        "id": 77,
        "item_id": 845,
        "description": "MEMBRESÍA GIMNASIO",
        "internal_id": "MEM-001",
        "quantity": 1.0,
        "unit_price": 118.0,
        "unit_value": 100.0,
        "affectation_igv_type_id": "10",
        "total_value": 100.0,
        "total_igv": 18.0,
        "total": 118.0,
        "apply_in_period": "all"
      }
    ],
    "subscriptions_count": 24,
    "can_delete": false,
    "checkout_url": "https://empresa.dominio/full_suscription/plans/3"
  }
}
```

### 404 — No existe

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/subscriptions/plans/{subscription_plan_id}"></div>
