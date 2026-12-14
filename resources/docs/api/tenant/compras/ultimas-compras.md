---
title: Últimas compras
description: "Devuelve las últimas compras (cantidad fija por página de la plataforma, normalmente 20), con búsqueda simple por serie o número."
sidebar_position: 10
sidebar_label: GET Últimas compras
---

# Últimas compras

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/purchases/records</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve las últimas compras (cantidad fija por página de la plataforma, normalmente 20), con búsqueda simple por serie o número. Para integraciones se recomienda `records-scroll`.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no | `F001` | Texto a buscar en serie o número. |

## Respuestas

### 200 — Listado

```json
{
  "data": [
    {
      "id": 77,
      "document_type_description": "FACTURA ELECTRÓNICA",
      "date_of_issue": "2026-11-07",
      "number": "F001-4587",
      "supplier_name": "DISTRIBUIDORA DEL SUR S.A.C.",
      "supplier_number": "20456789123",
      "currency_type_id": "PEN",
      "total": "118.00",
      "state_type_id": "01",
      "state_type_description": "Registrado"
    }
  ]
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/purchases/records"></div>
