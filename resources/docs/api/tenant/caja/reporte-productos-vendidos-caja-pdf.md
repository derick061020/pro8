---
title: Reporte de productos vendidos en la caja (PDF)
description: "Genera el PDF con los productos vendidos durante la caja (cantidades y montos)."
sidebar_position: 17
sidebar_label: GET Reporte de productos vendidos en la caja (PDF)
---

# Reporte de productos vendidos en la caja (PDF)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/cash/product-report/{cash_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Genera el PDF con los productos vendidos durante la caja (cantidades y montos).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Requiere token:** envía `Authorization: Bearer <api_token>` como en el resto de la API.

**Formato de respuesta:** **archivo** (PDF, XML, ZIP, Excel o texto), no JSON. PDF en línea (`application/pdf`).

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `cash_id` | integer | Sí | Id de la caja. |

**Errores:**
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `cash_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — PDF

```
%PDF-1.7
%âãÏÓ
... (contenido binario del PDF) ...
%%EOF
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/cash/product-report/{cash_id}"></div>
