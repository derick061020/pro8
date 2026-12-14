---
title: Ubigeos (departamentos, provincias y distritos)
description: "Árbol de ubigeos del Perú para armar location_id ([departamento, provincia, distrito])."
sidebar_position: 9
sidebar_label: GET Ubigeos (departamentos, provincias y distritos)
---

# Ubigeos (departamentos, provincias y distritos)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/persons/locations</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Árbol de ubigeos del Perú para armar `location_id` (`[departamento, provincia, distrito]`). Cambia muy poco: guárdalo en caché.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Devuelve `{locations: [...]}`.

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

<div class="docs-try" data-method="get" data-path="/api/persons/locations"></div>
