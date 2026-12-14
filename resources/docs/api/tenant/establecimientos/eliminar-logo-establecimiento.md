---
title: Eliminar logo del establecimiento
description: "Quita el logo propio del establecimiento (vuelve a usarse el logo de la empresa)."
sidebar_position: 7
sidebar_label: DELETE Eliminar logo del establecimiento
---

# Eliminar logo del establecimiento

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--delete">DELETE</span> <code>/api/establishments/{establishment_id}/logo</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Quita el logo propio del establecimiento (vuelve a usarse el logo de la empresa).

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Errores:** `404` si el establecimiento no existe.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `establishment_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Logo eliminado

```json
{
  "success": true,
  "data": {
    "id": 2,
    "description": "SUCURSAL MIRAFLORES",
    "country_id": "PE",
    "department_id": "15",
    "province_id": "1501",
    "district_id": "150122",
    "address": "AV. LARCO 456",
    "addresses": [],
    "telephone": "014445566",
    "email": "miraflores@empresa.com",
    "code": "0001",
    "trade_address": "AV. LARCO 456 - MIRAFLORES",
    "web_address": "https://empresa.com",
    "aditional_information": "Horario: lunes a sábado de 9 a 18 h",
    "customer_id": null,
    "customer_number": null,
    "logo": null,
    "has_igv_31556": false,
    "template_pdf": "default",
    "template_ticket_pdf": "default",
    "department": "LIMA",
    "province": "LIMA",
    "district": "MIRAFLORES",
    "warehouse_id": 2
  },
  "message": "Logo eliminado con éxito"
}
```

### 404 — No existe

```json
{
  "success": false,
  "message": "Registro no encontrado."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="delete" data-path="/api/establishments/{establishment_id}/logo"></div>
