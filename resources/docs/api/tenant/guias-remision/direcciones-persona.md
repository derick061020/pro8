---
title: Direcciones de una persona
description: "Direcciones guardadas de una persona, para usarlas como partida o llegada (o como direccion_remitente_id / direccion_destinatario_id en guías de transportista)."
sidebar_position: 20
sidebar_label: GET Direcciones de una persona
---

# Direcciones de una persona

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/dispatch-addresses/get_by_person/{customer_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Direcciones guardadas de una persona, para usarlas como partida o llegada (o como `direccion_remitente_id` / `direccion_destinatario_id` en guías de transportista).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Arreglo sin envoltura; `[]` si no tiene direcciones.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `customer_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Direcciones

```json
[
  {
    "id": 12,
    "location_id": [
      "15",
      "1501",
      "150122"
    ],
    "address": "Av. Larco 345, Miraflores",
    "code": "0001",
    "has_consigned": false
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/dispatch-addresses/get_by_person/{customer_id}"></div>
