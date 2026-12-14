---
title: Consultar versión de la API
description: "Devuelve la versión de la API y su nivel de compatibilidad (api_level)."
sidebar_position: 1
sidebar_label: GET Consultar versión de la API
---

# Consultar versión de la API

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/version</code></p>

**Autenticación:** ninguna.

Devuelve la versión de la API y su nivel de compatibilidad (`api_level`). Consúltalo **antes de iniciar sesión** para comprobar que tu integración es compatible con el servidor: si el `api_level` del servidor es mayor que el que soporta tu integración, revisa las novedades antes de continuar.

**Endpoint público:** no requiere token.

**Formato de respuesta:** heredado **sin envoltura** `{version, api_level}` (sin `success`).

| Campo | Tipo | Descripción |
|---|---|---|
| `version` | string | Versión de la API. |
| `api_level` | integer | Nivel de compatibilidad; sube cuando hay cambios que una integración debe conocer. |

## Respuestas

### 200 — 200 OK

```json
{
  "version": "v9.5",
  "api_level": 1
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/version"></div>
