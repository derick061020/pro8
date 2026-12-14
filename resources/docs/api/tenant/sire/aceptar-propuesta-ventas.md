---
title: Aceptar la propuesta de ventas
description: "Acepta en SUNAT la propuesta del Registro de Ventas (RVIE) del periodo {sire_period} (AAAAMM)."
sidebar_position: 5
sidebar_label: POST Aceptar la propuesta de ventas
---

# Aceptar la propuesta de ventas

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/sire/sale/periods/{sire_period}/accept</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Acepta en SUNAT la **propuesta del Registro de Ventas** (RVIE) del periodo `{sire_period}` (AAAAMM). Solo existe para ventas: SUNAT no tiene esta operación para compras (RCE).

**Importante:** aceptar la propuesta la deja como el registro de ventas del periodo ante SUNAT. Revisa antes la comparación.

**Quién puede usarlo:** administradores y usuarios con el nivel de acceso *Resumen de cuentas* (`account_summary`), el mismo que exige el panel en SIRE.

**Formato de respuesta:** estándar `{success, data, message?}` con códigos HTTP reales.

Límite: 5 peticiones por minuto. `data.sunat` es la respuesta de SUNAT tal cual.

**Errores:** `422` periodo inválido. **Errores comunes:** `422` faltan las credenciales SUNAT de la empresa o SUNAT las rechazó; `502` SUNAT respondió con error (su cuerpo va en `sunat_error` y su código en `sunat_code`); `504` no hubo conexión con SUNAT; `403` sin permiso.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `sire_period` | ruta | sí | `202610` |  |

## Respuestas

### 200 — Aceptada

```json
{
  "success": true,
  "data": {
    "period": "202610",
    "sunat": {
      "numTicket": "20260300000099"
    }
  },
  "message": "Propuesta del Registro de Ventas aceptada."
}
```

### 502 — Error de SUNAT

```json
{
  "success": false,
  "message": "SIRE. SUNAT respondió con error 500: Servicio no disponible",
  "sunat_code": 500,
  "sunat_error": {
    "cod": "500",
    "msg": "Servicio no disponible"
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/sire/sale/periods/{sire_period}/accept"></div>
