---
title: Empresas vinculadas (multiusuario)
description: "Empresas a las que el usuario del token puede cambiar sin volver a iniciar sesión (incluida la actual, con id"
sidebar_position: 8
sidebar_label: GET Empresas vinculadas (multiusuario)
---

# Empresas vinculadas (multiusuario)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/multi-users/records</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Empresas a las que el usuario del token puede cambiar sin volver a iniciar sesión (incluida la actual, con `id: null`).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Arreglo sin envoltura.

## Respuestas

### 200 — Empresas

```json
[
  {
    "id": 4,
    "is_destination": true,
    "client_full_name": "20987654321 - SUCURSAL NORTE S.A.C.",
    "fqdn": "norte.dominio"
  },
  {
    "id": null,
    "is_destination": true,
    "client_full_name": "20123456789 - MI EMPRESA S.A.C.",
    "fqdn": "empresa.dominio"
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/multi-users/records"></div>
