---
title: Tasa de IGV aplicable
description: "Devuelve la tasa de IGV para un establecimiento y fecha"
sidebar_position: 7
sidebar_label: POST Tasa de IGV aplicable
---

# Tasa de IGV aplicable

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/store/get_igv</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve la tasa de IGV para un establecimiento y fecha: `0.18`, o la tasa reducida de la Ley 31556 si el establecimiento está acogido y la fecha está en el periodo vigente.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Devuelve solo el número (p. ej. `0.18`).

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `establishment_id` | integer | Sí | Id del establecimiento. |
| `date` | date | Sí | Fecha de emisión `YYYY-MM-DD`. |

## Cuerpo

`Content-Type: application/json`

```json
{
  "establishment_id": "1",
  "date": "2026-11-07"
}
```

## Respuestas

### 200 — Tasa

```json
0.18
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/store/get_igv"></div>
