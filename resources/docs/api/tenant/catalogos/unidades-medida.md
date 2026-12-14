---
title: Unidades de medida
description: "Catálogo SUNAT 03"
sidebar_position: 11
sidebar_label: GET Unidades de medida
---

# Unidades de medida

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/catalogs/unit-types</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogo SUNAT 03: unidades de medida habilitadas en la empresa, ordenadas por descripción.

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
| `id` | string | Sí | Código a enviar en el campo correspondiente del comprobante / registro. |
| `description` | string | Sí | Descripción para mostrar al usuario. |
| `symbol` | string | No | Abreviatura para mostrar. |
| `active` | boolean | Sí | `true` si la empresa lo tiene activo. |

Usa `NIU` para bienes y `ZZ` para servicios (los servicios no controlan stock).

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
      "id": "BX",
      "description": "CAJA",
      "symbol": "caja",
      "active": true
    },
    {
      "id": "KGM",
      "description": "KILOGRAMO",
      "symbol": "kg",
      "active": true
    },
    {
      "id": "LTR",
      "description": "LITRO",
      "symbol": "l",
      "active": true
    },
    {
      "id": "NIU",
      "description": "UNIDAD (BIENES)",
      "symbol": "und",
      "active": true
    },
    {
      "id": "ZZ",
      "description": "UNIDAD (SERVICIOS)",
      "symbol": "und",
      "active": true
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/catalogs/unit-types"></div>
