---
title: Proveedores PSE
description: "Proveedores PSE activos para usar en Configurar PSE."
sidebar_position: 5
sidebar_label: GET Proveedores PSE
---

# Proveedores PSE

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/company/pse-providers</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Proveedores PSE activos para usar en **Configurar PSE**. `supports_connection_test` indica si **Probar conexión** puede validar sus credenciales.

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). `data` es un arreglo.

**Errores:**
- `403` si el usuario no es administrador.
- `401` sin token o con un token inválido.

## Respuestas

### 200 — Proveedores

```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "name": "gior",
      "description": "Gior Technology",
      "supports_connection_test": true
    },
    {
      "id": 3,
      "name": "qpse",
      "description": "QPSE",
      "supports_connection_test": true
    },
    {
      "id": 4,
      "name": "sendfact",
      "description": "SendFact",
      "supports_connection_test": false
    },
    {
      "id": 5,
      "name": "validapse",
      "description": "Validapse",
      "supports_connection_test": true
    }
  ]
}
```

### 403 — Usuario no administrador

```json
{
  "success": false,
  "message": "Solo un administrador puede gestionar este recurso."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/company/pse-providers"></div>
