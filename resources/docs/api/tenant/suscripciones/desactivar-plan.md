---
title: Desactivar plan
description: "Desactiva el plan"
sidebar_position: 7
sidebar_label: POST Desactivar plan
---

# Desactivar plan

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/subscriptions/plans/{subscription_plan_id}/deactivate</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Desactiva el plan: no admite nuevas suscripciones. Las suscripciones existentes siguen cobrándose.

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único).

**Parámetros de la ruta:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `subscription_plan_id` | integer | Sí | Id del plan. |

**Errores:**
- `403` si el usuario no es administrador.
- `404` si el registro no existe.
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `subscription_plan_id` | ruta | sí | `3` |  |

## Respuestas

### 200 — Desactivado

```json
{
  "success": true,
  "data": {
    "id": 3,
    "name": "Plan Mensual Gold",
    "description": "Acceso ilimitado al gimnasio y clases grupales",
    "status": false,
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
  },
  "message": "Plan desactivado"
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

<div class="docs-try" data-method="post" data-path="/api/subscriptions/plans/{subscription_plan_id}/deactivate"></div>
