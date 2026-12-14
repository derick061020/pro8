---
title: Tipos de documento de identidad
description: "Catálogo SUNAT 06"
sidebar_position: 2
sidebar_label: GET Tipos de documento de identidad
---

# Tipos de documento de identidad

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/catalogs/identity-document-types</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogo SUNAT 06: tipos de documento de identidad del cliente, proveedor o conductor. Vienen en el orden en que conviene mostrarlos (DNI, RUC, pasaporte...).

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
| `active` | boolean | Sí | `true` si la empresa lo tiene activo. |

Para boletas a consumidor final sin documento se usa el código `-` (VARIOS) con número `99999999`, si está activo.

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
      "id": "1",
      "description": "DNI",
      "active": true
    },
    {
      "id": "6",
      "description": "RUC",
      "active": true
    },
    {
      "id": "7",
      "description": "PASAPORTE",
      "active": true
    },
    {
      "id": "4",
      "description": "CARNET DE EXTRANJERÍA",
      "active": true
    },
    {
      "id": "0",
      "description": "Doc.trib.no.dom.sin.ruc",
      "active": true
    },
    {
      "id": "-",
      "description": "VARIOS - VENTAS MENORES A S/.700.00 Y OTROS",
      "active": true
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/catalogs/identity-document-types"></div>
