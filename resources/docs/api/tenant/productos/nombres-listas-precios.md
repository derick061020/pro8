---
title: Nombres de las listas de precios
description: "Nombres configurados para los precios 1, 2 y 3 de las presentaciones (price1, price2, price3 en item_unit_types)."
sidebar_position: 16
sidebar_label: GET Nombres de las listas de precios
---

# Nombres de las listas de precios

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/items/list-price</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Nombres configurados para los precios 1, 2 y 3 de las presentaciones (`price1`, `price2`, `price3` en `item_unit_types`).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`).

## Respuestas

### 200 — Etiquetas

```json
{
  "price1": "Precio público",
  "price2": "Precio mayorista",
  "price3": "Precio distribuidor"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/items/list-price"></div>
