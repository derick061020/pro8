---
title: Solicitar descarga masiva de comprobantes
description: "Genera un PDF con la representación impresa de todos los comprobantes del rango (facturas, boletas, notas de venta y guías)."
sidebar_position: 6
sidebar_label: POST Solicitar descarga masiva de comprobantes
---

# Solicitar descarga masiva de comprobantes

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/reports/massive-documents/export</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Genera un **PDF con la representación impresa** de todos los comprobantes del rango (facturas, boletas, notas de venta y guías). Más de 100 comprobantes se dividen en lotes de hasta 100 y se entregan en un **ZIP**.

**Quién puede usarlo:** administradores y vendedores. Si al usuario se le asignaron módulos, necesita el módulo del reporte — esta descarga no exige módulo —. **Un vendedor solo obtiene sus propios comprobantes y movimientos** (los que registró o en los que figura como vendedor): el reporte se genera con su usuario aunque envíe filtros de otros.

**Formato de respuesta:** estándar `{success, data, message?}` (registro único). Responde **`202 Accepted`** con la fila de la bandeja (`data.id`, `data.status = IN_PROCESS`). El archivo se genera en segundo plano: consulta **Estado de un reporte** y descárgalo con **Descargar reporte**.

**Cuerpo (JSON):**

| Campo | Tipo | Obligatorio | Descripción / valores permitidos |
|---|---|---|---|
| `date_start` | YYYY-MM-DD | Sí | Fecha inicial (inclusive). |
| `date_end` | YYYY-MM-DD | Sí | Fecha final (inclusive). Igual o posterior a `date_start`. |
| `document_types` | array de string | No | `01` factura, `03` boleta, `80` nota de venta, `09` guía. Sin él, todos. |
| `person_id` | integer | No | Id del cliente. |
| `series` | string | No | Solo esa serie. |
| `sellers` | array de integer | No | Solo comprobantes de esos vendedores. |
| `number_from / number_to` | integer | No | Rango de correlativos (ambos). |
| `paper` | string | No | `a4` (por defecto), `a5`, `ticket` (80 mm) o `ticket_58`. Las guías solo salen en A4. |
| `record_chunk` | integer (1 a 100) | No | Tamaño del lote. Sin él, se usa 100 cuando hay más de 100 comprobantes. |

**Errores:**
- `422` si `number_to` es menor que `number_from`.
- `403` si el usuario no tiene el módulo del reporte.
- `422` `{success: false, message: {campo: [errores]}}` si falla la validación de filtros (fechas, formato, ids inexistentes...). No se crea ningún reporte.
- `401` sin token o con un token inválido.

## Cuerpo

`Content-Type: application/json`

```json
{
  "date_start": "2026-11-01",
  "date_end": "2026-11-07",
  "document_types": [
    "01",
    "03"
  ],
  "paper": "a4"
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
    "report": "massive-documents",
    "module": "REPORT",
    "type": "Descarga masiva de documentos",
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

<div class="docs-try" data-method="post" data-path="/api/reports/massive-documents/export"></div>
