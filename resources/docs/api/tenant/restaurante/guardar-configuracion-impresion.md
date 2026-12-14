---
title: Guardar configuración de impresión
description: "Actualiza la configuración de impresión del restaurante."
sidebar_position: 4
sidebar_label: POST Guardar configuración de impresión
---

# Guardar configuración de impresión

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/restaurant/printers/set</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Actualiza la configuración de impresión del restaurante. Todos los campos son opcionales; los que no envías no cambian.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `printer_enabled` | boolean | No | Activa la impresión automática. |
| `print_local_enabled` | boolean | No | Solo permite imprimir desde la misma red que el servicio de impresión local. |
| `printer_name_comanda` | string | No | Impresora de comandas (máx. 255). |
| `printer_name_documents` | string | No | Impresora de comprobantes (máx. 255). |
| `printer_name_precuenta` | string | No | Impresora de precuentas (máx. 255). |
| `printer_per_area_enabled` | boolean | No | Imprime cada comanda en la impresora de su área de preparación. |
| `print_destination` | boolean | No | Incluye el destino (mesa/ambiente) en la impresión. |

**Errores:**
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de campos.

## Cuerpo

`Content-Type: application/json`

```json
{
  "printer_enabled": true,
  "print_local_enabled": false,
  "printer_name_comanda": "COCINA-01",
  "printer_name_documents": "CAJA-01",
  "printer_name_precuenta": "CAJA-01",
  "printer_per_area_enabled": true,
  "print_destination": true
}
```

## Respuestas

### 200 — Guardada

```json
{
  "success": true,
  "message": "Configuración de impresión guardada."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/restaurant/printers/set"></div>
