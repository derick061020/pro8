---
title: Tipos de retención
description: "Catálogo SUNAT 23"
sidebar_position: 16
sidebar_label: GET Tipos de retención
---

# Tipos de retención

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/catalogs/retention-types</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Catálogo SUNAT 23: régimen de retención del IGV, con su tasa.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). Aquí `data` es la **lista completa** (sin paginación ni `pagination`): son catálogos cortos.

**Activos:** este catálogo no se activa ni desactiva por empresa: siempre devuelve todos los registros (`all` no tiene efecto).

**Campos de cada fila de `data`:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `id` | string | Sí | Código a enviar en el campo correspondiente del comprobante / registro. |
| `description` | string | Sí | Descripción para mostrar al usuario. |
| `percentage` | number | Sí | Tasa de retención. |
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
      "description": "Tasa 3%",
      "percentage": 3.0,
      "active": true
    },
    {
      "id": "02",
      "description": "Tasa 6%",
      "percentage": 6.0,
      "active": true
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/catalogs/retention-types"></div>
