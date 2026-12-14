---
title: Estado del ticket
description: "Estado del proceso de SUNAT del ticket."
sidebar_position: 3
sidebar_label: GET Estado del ticket
---

# Estado del ticket

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/sire/{sire_type}/tickets/{sire_ticket}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Estado del proceso de SUNAT del ticket. `{sire_type}`: `sale` (Registro de Ventas, RVIE) o `purchase` (Registro de Compras, RCE).

| Parámetro | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `period` | string | Sí | Periodo AAAAMM con el que se pidió el ticket. |
| `page` | integer | No | Página de la consulta de SUNAT (por defecto 1). |

`finished: true` (estado `06`) indica que la propuesta está lista: pasa a *Comparar propuesta con el sistema*.

**Quién puede usarlo:** administradores y usuarios con el nivel de acceso *Resumen de cuentas* (`account_summary`), el mismo que exige el panel en SIRE.

**Formato de respuesta:** estándar `{success, data, message?}` con códigos HTTP reales.

**Errores:** `404` SUNAT no tiene registros para ese ticket y periodo; `422` falta `period` o no es AAAAMM. **Errores comunes:** `422` faltan las credenciales SUNAT de la empresa o SUNAT las rechazó; `502` SUNAT respondió con error (su cuerpo va en `sunat_error` y su código en `sunat_code`); `504` no hubo conexión con SUNAT; `403` sin permiso.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `sire_type` | ruta | sí | `sale` |  |
| `sire_ticket` | ruta | sí | `20260300000077` |  |
| `period` | query | sí | `202610` | Periodo tributario AAAAMM (obligatorio) |

## Respuestas

### 200 — En proceso

```json
{
  "success": true,
  "data": {
    "type": "sale",
    "period": "202610",
    "ticket": "20260300000077",
    "status_code": "02",
    "status": "En proceso",
    "finished": false,
    "filename": null
  }
}
```

### 200 — Terminado

```json
{
  "success": true,
  "data": {
    "type": "sale",
    "period": "202610",
    "ticket": "20260300000077",
    "status_code": "06",
    "status": "Terminado",
    "finished": true,
    "filename": "LE2010000000120261000140400021112.zip"
  }
}
```

### 404 — Sin registros

```json
{
  "success": false,
  "message": "SIRE. No hay registros en esta página"
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/sire/{sire_type}/tickets/{sire_ticket}"></div>
