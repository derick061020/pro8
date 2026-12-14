---
title: Tipos de documento relacionado (guía)
description: "Catálogo SUNAT 61"
sidebar_position: 25
sidebar_label: GET Tipos de documento relacionado (guía)
---

# Tipos de documento relacionado (guía)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/catalogs/related-document-types</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogo SUNAT 61: tipos de documento que se pueden relacionar en una guía de remisión.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). Aquí `data` es la **lista completa** (sin paginación ni `pagination`): son catálogos cortos.

**Activos:** este catálogo no se activa ni desactiva por empresa: siempre devuelve todos los registros (`all` no tiene efecto).

**Campos de cada fila de `data`:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | string | Sí | Código a enviar en el campo correspondiente del comprobante / registro. |
| `description` | string | Sí | Descripción para mostrar al usuario. |
| `active` | boolean | Sí | `true` si la empresa lo tiene activo. |

**Errores:**
- `401` sin token o con un token inválido.

## Respuestas

### 200 — Catálogo

```json
{
  "success": true,
  "data": [
    {
      "id": "01",
      "description": "Factura",
      "active": true
    },
    {
      "id": "03",
      "description": "Boleta de Venta",
      "active": true
    },
    {
      "id": "09",
      "description": "Guía de Remisión Remitente",
      "active": true
    },
    {
      "id": "50",
      "description": "Declaración Aduanera de Mercancías",
      "active": true
    },
    {
      "id": "52",
      "description": "Declaración Simplificada (DS)",
      "active": true
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/catalogs/related-document-types"></div>
