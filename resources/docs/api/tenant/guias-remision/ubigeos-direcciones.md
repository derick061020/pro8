---
title: Ubigeos para direcciones
description: "Árbol de ubigeos (departamento → provincia → distrito) para elegir location_id al guardar direcciones de partida o llegada."
sidebar_position: 18
sidebar_label: GET Ubigeos para direcciones
---

# Ubigeos para direcciones

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/dispatch-addresses/tables</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Árbol de ubigeos (departamento → provincia → distrito) para elegir `location_id` al guardar direcciones de partida o llegada.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Objeto `{locations: [...]}`.

## Respuestas

### 200 — Ubigeos

```json
{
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
            },
            {
              "value": "150122",
              "label": "MIRAFLORES (150122)"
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

<div class="docs-try" data-method="get" data-path="/api/dispatch-addresses/tables"></div>
