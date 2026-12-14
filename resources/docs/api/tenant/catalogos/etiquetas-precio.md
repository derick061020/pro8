---
title: Etiquetas de precio
description: "Listas de precio de la empresa (precio público, mayorista...), en su orden."
sidebar_position: 31
sidebar_label: GET Etiquetas de precio
---

# Etiquetas de precio

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/catalogs/price-labels</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Listas de precio de la empresa (precio público, mayorista...), en su orden. Cada producto puede tener un precio por etiqueta.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). Aquí `data` es la **lista completa** (sin paginación ni `pagination`): son catálogos cortos.

**Activos e inactivos:** por defecto solo devuelve los registros **activos** de la empresa (los que se ofrecen en los formularios del sistema). Envía `all=1` para incluir también los inactivos; cada fila trae `active` para distinguirlos. Un código inactivo puede ser rechazado al registrar comprobantes: usa siempre los activos.

**Parámetros de la URL (query):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `all` | 0 / 1 | No | `1` = incluir inactivos. |

**Campos de cada fila de `data`:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `description` | string | Sí | Descripción para mostrar al usuario. |
| `id` | integer | Sí | Id para `price_label_id`. |
| `position` | integer | Sí | Orden de la etiqueta (1 = principal). |
| `is_default` | boolean | Sí | `true` = precio que se usa por defecto al vender. |
| `active` | boolean | Sí | `true` si la empresa lo tiene activo. |

**Errores:**
- `401` sin token o con un token inválido.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `all` | query | no | `1` | `1` = incluir también los registros inactivos (cada fila trae `active`). Por defecto solo activos. |

## Respuestas

### 200 — Catálogo

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "description": "Precio público",
      "position": 1,
      "is_default": true,
      "active": true
    },
    {
      "id": 2,
      "description": "Precio mayorista",
      "position": 2,
      "is_default": false,
      "active": true
    },
    {
      "id": 3,
      "description": "Precio distribuidor",
      "position": 3,
      "is_default": false,
      "active": true
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/catalogs/price-labels"></div>
