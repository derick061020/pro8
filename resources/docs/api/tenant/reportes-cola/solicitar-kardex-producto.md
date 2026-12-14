---
title: Solicitar kardex de un producto
description: "Kardex (movimientos de entrada y salida con saldo) de un producto en un almacén, en PDF."
sidebar_position: 7
sidebar_label: POST Solicitar kardex de un producto
---

# Solicitar kardex de un producto

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/reports/kardex/export</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

**Kardex** (movimientos de entrada y salida con saldo) de un producto en un almacén, en PDF. El saldo inicial es el acumulado antes de `date_start`. Más de 500 movimientos se dividen en varios PDF entregados en un **ZIP**.

**Quién puede usarlo:** administradores y vendedores. Si al usuario se le asignaron módulos, necesita el módulo del reporte (*Reportes*, *Inventario* o *Finanzas*, según el caso), igual que en el panel web; si no, responde `403`. **Un vendedor solo obtiene sus propios comprobantes y movimientos** (los que registró o en los que figura como vendedor): el reporte se genera con su usuario aunque envíe filtros de otros.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). Responde **`202 Accepted`** con la fila de la bandeja (`data.id`, `data.status = IN_PROCESS`). El archivo se genera en segundo plano: consulta **Estado de un reporte** y descárgalo con **Descargar reporte**.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `item_id` | integer | Sí | Id del producto. |
| `warehouse_id` | integer | No | Almacén. Por defecto, el del establecimiento del usuario. Un vendedor solo puede pedir almacenes de su establecimiento. |
| `date_start` | YYYY-MM-DD | No | Desde. Sin fechas: todo el historial. |
| `date_end` | YYYY-MM-DD | No | Hasta. |
| `format` | string | No | Solo `pdf` (por defecto). |

**Errores:**
- `403` si un vendedor pide un almacén de otro establecimiento.
- `422` si falta `item_id` o no existe.
- `403` si el usuario no tiene el módulo del reporte.
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de filtros (fechas, formato, ids inexistentes...). No se crea ningún reporte.
- `401` sin token o con un token inválido.

## Cuerpo

`Content-Type: application/json`

```json
{
  "item_id": "1",
  "warehouse_id": 1,
  "date_start": "2026-11-01",
  "date_end": "2026-11-30"
}
```

## Respuestas

### 202 — En cola

```json
{
  "success": true,
  "data": {
    "id": 58,
    "status": "IN_PROCESS",
    "ready": false,
    "report": "kardex",
    "module": "INVENTORY",
    "type": "Reporte Kardex",
    "format": "pdf",
    "file_name": null,
    "user_id": 3,
    "date_init": "2026-11-07 10:15:02",
    "date_end": null,
    "download_url": null
  },
  "message": "El reporte se está procesando. Consulte su estado en la bandeja de descargas."
}
```

### 403 — Almacén de otro establecimiento

```json
{
  "success": false,
  "message": "Solo puedes consultar el kardex de los almacenes de tu establecimiento."
}
```

### 422 — Filtros inválidos

```json
{
  "success": false,
  "message": {
    "date_end": [
      "fecha final debe ser una fecha posterior o igual a fecha inicial."
    ]
  }
}
```

### 403 — Sin el módulo del reporte

```json
{
  "success": false,
  "message": "No tienes acceso al módulo de este reporte."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/reports/kardex/export"></div>
