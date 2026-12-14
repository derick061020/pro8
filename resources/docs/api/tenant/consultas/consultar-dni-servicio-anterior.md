---
title: Consultar DNI (servicio anterior)
description: "Consulta un DNI en un servicio público externo."
sidebar_position: 4
sidebar_label: GET Consultar DNI (servicio anterior)
---

# Consultar DNI (servicio anterior)

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/services/dni/{dni_number}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Consulta un DNI en un servicio público externo. Puede dejar de funcionar sin aviso: **usa preferentemente *Consultar RUC o DNI***.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Formato de respuesta:** heredado `{success, message?, data?}` sin paginación. Ante reglas de negocio puede responder **HTTP 200 con `success: false`**: revisa siempre `success`.

`data.name` es apellido paterno + materno + nombres. **Errores (HTTP 200 con `success: false`):** *DNI tiene 8 digitos.*, *Datos no encontrados.*

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `dni_number` | ruta | sí | `45678912` |  |

## Respuestas

### 200 — DNI

```json
{
  "success": true,
  "data": {
    "number": "45678912",
    "verification_code": "3",
    "name": "PEREZ QUISPE JUAN CARLOS",
    "names": "JUAN CARLOS",
    "first_name": "PEREZ",
    "last_name": "QUISPE"
  }
}
```

### 200 — No encontrado

```json
{
  "success": false,
  "message": "Datos no encontrados."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/services/dni/{dni_number}"></div>
