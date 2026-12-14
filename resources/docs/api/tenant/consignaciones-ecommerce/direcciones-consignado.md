---
title: Direcciones de un consignado
description: "Direcciones del cliente que tienen asignado el consignado."
sidebar_position: 7
sidebar_label: GET Direcciones de un consignado
---

# Direcciones de un consignado

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/consigneds/addresses</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Direcciones del cliente que tienen asignado el consignado.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`. Los registros vienen en `consigned_addresses`.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `consigned_id` | query | sí | `1` | Id del consignado. |
| `person_id` | query | sí | `1` | Id del cliente. |

## Respuestas

### 200 — Direcciones

```json
{
  "success": true,
  "consigned_addresses": [
    {
      "id": 9,
      "district_id": "040101",
      "address": "AV. EJERCITO 710, AREQUIPA"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/consigneds/addresses"></div>
