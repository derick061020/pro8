---
title: Listar periodos
description: "Periodicidades de cobro disponibles para los planes."
sidebar_position: 1
sidebar_label: GET Listar periodos
---

# Listar periodos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/subscriptions/periods</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Periodicidades de cobro disponibles para los planes. El `id` es el `cat_period_id` del plan.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). `data` es la lista completa, sin paginación.

**Errores:**
- `401` sin token o con un token inválido.

## Respuestas

### 200 — Periodos

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "code": "M",
      "name": "Mensual"
    },
    {
      "id": 2,
      "code": "Y",
      "name": "Anual"
    },
    {
      "id": 3,
      "code": "D",
      "name": "Diario"
    },
    {
      "id": 4,
      "code": "W",
      "name": "Semanal"
    },
    {
      "id": 5,
      "code": "Q",
      "name": "Quincenal"
    },
    {
      "id": 6,
      "code": "B",
      "name": "Bimestral"
    },
    {
      "id": 7,
      "code": "T",
      "name": "Trimestral"
    },
    {
      "id": 8,
      "code": "S",
      "name": "Semestral"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/subscriptions/periods"></div>
