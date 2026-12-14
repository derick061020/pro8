---
title: Eliminar certificado
description: "Quita el certificado digital de la empresa."
sidebar_position: 8
sidebar_label: DELETE Eliminar certificado
---

# Eliminar certificado

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/company/certificate</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Quita el certificado digital de la empresa.

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). `data` trae la configuración completa.

**Reglas:**
- En producción (sin PSE) no se puede: sube el nuevo certificado (reemplaza al actual) o vuelve primero a demo.

**Errores:**
- `403` si el usuario no es administrador.
- `403` si el proveedor del sistema bloqueó la configuración del entorno de la empresa (`editable: false`): no se pueden cambiar entorno, modo de envío, credenciales SOL/OSE ni el certificado.
- `404` si la empresa no tiene certificado.
- `409` si la empresa está en producción sin PSE.
- `401` sin token o con un token inválido.

## Respuestas

### 200 — Eliminado

```json
{
  "success": true,
  "data": {
    "editable": true,
    "environment": {
      "soap_type_id": "01",
      "code": "demo",
      "description": "Demo"
    },
    "send_mode": {
      "soap_send_id": "01",
      "description": "Sunat",
      "channel": "sunat",
      "uses_pse": false
    },
    "sol_user": "20123456789VENTAS01",
    "has_sol_password": true,
    "soap_url": null,
    "ose": {
      "username": null,
      "has_password": false
    },
    "sunat_api": {
      "client_id": "8c1f2a9e-0b6d-4c1e-9f3a-2d7e5b4a1c90",
      "has_client_secret": true
    },
    "has_certificate": false,
    "certificate": null,
    "pse": {
      "enabled": false,
      "provider": null,
      "pse_provider_id": null,
      "user_pse": null,
      "has_password": false,
      "has_credentials": false,
      "url_signature_pse": null,
      "url_send_cdr_pse": null,
      "url_login_pse": null,
      "client_id_pse": null
    },
    "ready_for_production": {
      "ok": false,
      "missing": [
        {
          "code": "certificate",
          "message": "Suba el certificado digital (.pfx) de la empresa."
        }
      ]
    },
    "warnings": [
      {
        "code": "demo_documents",
        "message": "Hay documentos creados en demo: bórrelos para evitar conflictos en producción.",
        "types": [
          {
            "description": "Factura/Boleta o Nota de Crédito o Nota de Débito",
            "count": 12
          }
        ]
      }
    ]
  },
  "message": "Certificado eliminado."
}
```

### 409 — En producción

```json
{
  "success": false,
  "message": "La empresa está en producción: no puede quedar sin certificado. Suba el nuevo certificado (reemplaza al actual) o vuelva primero a demo."
}
```

### 404 — Sin certificado

```json
{
  "success": false,
  "message": "La empresa no tiene certificado."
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

<div class="docs-try" data-method="delete" data-path="/api/company/certificate"></div>
