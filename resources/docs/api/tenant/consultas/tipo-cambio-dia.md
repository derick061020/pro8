---
title: Tipo de cambio del día
description: "Tipo de cambio SUNAT (compra y venta) de una fecha YYYY-MM-DD."
sidebar_position: 5
sidebar_label: GET Tipo de cambio del día
---

# Tipo de cambio del día

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/services/exchange/{exchange_date}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Tipo de cambio SUNAT (compra y venta) de una fecha `YYYY-MM-DD`. Usa el registrado en la empresa para esa fecha; si no existe lo consulta y lo guarda.

⚠️ Este endpoint usa GET por compatibilidad; próximamente tendrá una versión POST.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado **sin envoltura**: devuelve directamente el objeto o arreglo (sin `success`). Objeto `{date, purchase, sale}`.

**Reglas:** si el proveedor no responde se devuelve el último tipo de cambio registrado; si no hay ninguno, `purchase` y `sale` valen `1`. No hay respuesta de error explícita.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `exchange_date` | ruta | sí | `2026-11-07` |  |

## Respuestas

### 200 — Tipo de cambio

```json
{
  "date": "2026-11-07",
  "purchase": 3.745,
  "sale": 3.752
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/services/exchange/{exchange_date}"></div>
