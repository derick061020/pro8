---
title: Tipos de afectación del IGV
description: "Catálogo SUNAT 07"
sidebar_position: 3
sidebar_label: GET Tipos de afectación del IGV
---

# Tipos de afectación del IGV

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/catalogs/affectation-igv-types</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogo SUNAT 07: afectación del IGV de cada ítem (gravado, exonerado, inafecto, exportación, gratuitas).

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
| `exportation` | boolean | Sí | `true` si es de exportación. |
| `free` | boolean | Sí | `true` si es una operación gratuita (no onerosa): el ítem se emite con tipo de precio `02`. |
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
      "id": "10",
      "description": "Gravado - Operación Onerosa",
      "exportation": false,
      "free": false,
      "active": true
    },
    {
      "id": "11",
      "description": "Gravado – Retiro por premio",
      "exportation": false,
      "free": true,
      "active": true
    },
    {
      "id": "20",
      "description": "Exonerado - Operación Onerosa",
      "exportation": false,
      "free": false,
      "active": true
    },
    {
      "id": "30",
      "description": "Inafecto - Operación Onerosa",
      "exportation": false,
      "free": false,
      "active": true
    },
    {
      "id": "40",
      "description": "Exportación",
      "exportation": true,
      "free": false,
      "active": true
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/catalogs/affectation-igv-types"></div>
