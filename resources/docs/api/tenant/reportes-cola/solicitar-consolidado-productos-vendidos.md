---
title: Solicitar consolidado de productos vendidos
description: "Consolidado de productos vendidos (comprobantes y notas de venta)"
sidebar_position: 5
sidebar_label: POST Solicitar consolidado de productos vendidos
---

# Solicitar consolidado de productos vendidos

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/reports/sales-consolidated/export</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Consolidado de **productos vendidos** (comprobantes y notas de venta): detalle por comprobante o totales por producto, en PDF o Excel. Por API siempre se genera en la bandeja (el panel web solo la usa desde 500 registros).

**Quién puede usarlo:** administradores y vendedores. Si al usuario se le asignaron módulos, necesita el módulo del reporte (*Reportes*, *Inventario* o *Finanzas*, según el caso), igual que en el panel web; si no, responde `403`. **Un vendedor solo obtiene sus propios comprobantes y movimientos** (los que registró o en los que figura como vendedor): el reporte se genera con su usuario aunque envíe filtros de otros.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). Responde **`202 Accepted`** con la fila de la bandeja (`data.id`, `data.status = IN_PROCESS`). El archivo se genera en segundo plano: consulta **Estado de un reporte** y descárgalo con **Descargar reporte**.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `format` | string | Sí | `pdf` o `xlsx`. |
| `export_mode` | string | No | `detail` (por defecto), `totals` (totales por producto), `ticket` / `ticket80` (totales en ticket de 58 / 80 mm, solo PDF). |
| `date_start` | YYYY-MM-DD | Sí | Fecha inicial (inclusive). |
| `date_end` | YYYY-MM-DD | Sí | Fecha final (inclusive). Igual o posterior a `date_start`. |
| `establishment_id` | integer | No | Solo ese establecimiento. |
| `person_id` | integer | No | Id del cliente. |
| `document_type_id` | array de string | No | `01`, `03`, `80`. Sin él, todos. |
| `series` | string | No | Solo esa serie. |
| `user_id` | array de integer | No | Usuarios por los que filtrar. |
| `user_type` | string | No | `CREADOR` (por defecto) o `VENDEDOR`. |

**Errores:**
- `422` si `export_mode` es `ticket`/`ticket80` y el formato no es `pdf`.
- `403` si el usuario no tiene el módulo del reporte.
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de filtros (fechas, formato, ids inexistentes...). No se crea ningún reporte.
- `401` sin token o con un token inválido.

## Cuerpo

`Content-Type: application/json`

```json
{
  "format": "pdf",
  "export_mode": "totals",
  "date_start": "2026-11-01",
  "date_end": "2026-11-30",
  "document_type_id": [
    "01",
    "03",
    "80"
  ]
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
    "report": "sales-consolidated",
    "module": "REPORT",
    "type": "Consolidado de items de ventas",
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

<div class="docs-try" data-method="post" data-path="/api/reports/sales-consolidated/export"></div>
