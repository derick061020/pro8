---
title: Reporte general de caja (PDF)
description: "Genera el reporte general de la caja"
sidebar_position: 16
sidebar_label: GET Reporte general de caja (PDF)
---

# Reporte general de caja (PDF)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/cash/general-report/{cash_id}/{cash_report_format}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Genera el reporte general de la caja: resumen de ingresos y egresos, ventas y cobros por método de pago.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Requiere token:** envía `Authorization: Bearer <api_token>` como en el resto de la API.

**Formato de respuesta:** **archivo** (PDF, XML, ZIP, Excel o texto), no JSON. PDF en línea (`Content-Type: application/pdf`, `Content-Disposition: inline`).

**Parámetros de la URL:**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `cash_id` | integer | Sí | Id de la caja. |
| `format` | string | No | `a4` (por defecto) o `ticket` (80 mm). Si lo omites, la URL termina en el id de la caja. |

**Errores:**
- `404` `{success: false, message: "Registro no encontrado."}` si el id no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `cash_id` | ruta | sí | `1` |  |
| `cash_report_format` | ruta | sí | `a4` |  |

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

<div class="docs-try" data-method="get" data-path="/api/cash/general-report/{cash_id}/{cash_report_format}"></div>
