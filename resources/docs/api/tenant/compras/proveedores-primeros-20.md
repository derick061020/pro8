---
title: Proveedores (primeros 20)
description: "Primeros 20 proveedores ordenados por nombre, para cargar un selector."
sidebar_position: 14
sidebar_label: GET Proveedores (primeros 20)
---

# Proveedores (primeros 20)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/purchases/suppliers</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Primeros 20 proveedores ordenados por nombre, para cargar un selector.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** listado de **cantidad fija** (take/limit): devuelve como máximo N registros, sin metadatos de paginación. Arreglo sin envoltura, máximo 20.

## Respuestas

### 200 — Proveedores

```json
[
  {
    "id": 14,
    "description": "20456789123 - DISTRIBUIDORA DEL SUR S.A.C.",
    "name": "DISTRIBUIDORA DEL SUR S.A.C.",
    "number": "20456789123",
    "identity_document_type_id": "6",
    "address": "JR. LOS ANDES 789, CUSCO",
    "email": "ventas@distsur.pe",
    "selected": false
  }
]
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/purchases/suppliers"></div>
