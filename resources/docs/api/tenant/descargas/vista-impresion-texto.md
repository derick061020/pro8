---
title: Vista de impresión en texto
description: "Devuelve el contenido de impresión del comprobante o nota de venta convertido a texto plano, para impresoras térmicas que imprimen texto."
sidebar_position: 4
sidebar_label: GET Vista de impresión en texto
---

# Vista de impresión en texto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/document-print-pdf-text/{print_model}/{document_external_id}/{print_format}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve el contenido de impresión del comprobante o nota de venta convertido a **texto plano**, para impresoras térmicas que imprimen texto.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). No se restringe por vendedor: cualquier usuario puede operar sobre cualquier registro de la empresa.

**Formato de respuesta:** **archivo** (PDF, XML, ZIP, Excel o texto), no JSON. `text/plain`.

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `print_model (ruta)` | string | Sí | `document` o `saleNote`. |
| `document_external_id (ruta)` | string (uuid) | Sí | `external_id` del documento. |
| `print_format (ruta)` | string | Sí | `ticket`, `ticket_58`, `a4`... |

**Errores:** `500` `{success: false, message}` si el `external_id` no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `print_model` | ruta | sí | `document` |  |
| `document_external_id` | ruta | sí | `` |  |
| `print_format` | ruta | sí | `a4` |  |

## Respuestas

### 200 — Texto

```
MI EMPRESA S.A.C.
RUC 20123456789
FACTURA ELECTRÓNICA
F001-1520
...
TOTAL: S/ 118.00
```

### 500 — No existe

```json
{
  "success": false,
  "message": "El código 9b2f6c1e-7a44-4d0b-9a55-0f3c2a1d8e77 es inválido, no se encontro documento relacionado"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/document-print-pdf-text/{print_model}/{document_external_id}/{print_format}"></div>
