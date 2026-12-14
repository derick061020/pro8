---
title: Bancos
description: "Bancos registrados en la empresa (para bank_id al crear una cuenta bancaria)."
sidebar_position: 21
sidebar_label: GET Bancos
---

# Bancos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/catalogs/banks</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Bancos registrados en la empresa (para `bank_id` al crear una cuenta bancaria). Ordenados por nombre.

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
| `id` | integer | Sí | Id para `bank_id`. |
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
      "description": "BANCO DE CREDITO DEL PERU",
      "active": true
    },
    {
      "id": 2,
      "description": "BBVA",
      "active": true
    },
    {
      "id": 3,
      "description": "INTERBANK",
      "active": true
    },
    {
      "id": 4,
      "description": "SCOTIABANK",
      "active": true
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/catalogs/banks"></div>
