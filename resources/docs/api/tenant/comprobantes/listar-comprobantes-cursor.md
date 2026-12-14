---
title: Listar comprobantes con cursor
description: "Listado paginado por cursor de comprobantes (más recientes primero)."
sidebar_position: 3
sidebar_label: GET Listar comprobantes con cursor
---

# Listar comprobantes con cursor

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/documents/records-scroll</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Listado paginado por cursor de comprobantes (más recientes primero). Con `document_type_id=80` lista **notas de venta** con el mismo formato.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador ve todos los registros; un vendedor solo los que registró él.

**Formato de respuesta:** listado con **paginación por cursor** `{success, data[], pagination: {next_cursor, has_more}}`.

**Paginación por cursor:** envía `limit` (1 a 100, por defecto 15). La respuesta trae `pagination.next_cursor`; para la página siguiente repite la misma consulta agregando `cursor=<next_cursor>`. Cuando `pagination.has_more` es `false` no hay más páginas.

Estados (`state_type_id`): `01` registrado, `03` enviado, `05` aceptado, `07` observado, `09` rechazado, `11` anulado, `13` por anular.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `document_type_id` | query | no | `01` | Tipo: `01` factura, `03` boleta, `07` nota de crédito, `08` nota de débito, `80` nota de venta. Sin valor: todos los comprobantes electrónicos. |
| `state_type_id` | query | no | `05` | Estado (solo comprobantes electrónicos). |
| `total_canceled` | query | no | `0` | Solo notas de venta (`80`): `1` pagadas, `0` con saldo. |
| `series` | query | no | `F001` | Serie exacta. |
| `number` | query | no | `152` | Número (coincidencia parcial). |
| `customer_id` | query | no | `1` | Id del cliente. |
| `date_start` | query | no | `2026-11-01` | Desde `YYYY-MM-DD` (requiere `date_end`). |
| `date_end` | query | no | `2026-11-30` | Hasta `YYYY-MM-DD`. |
| `limit` | query | no | `15` | Registros por página, de 1 a 100. Por defecto 15. |
| `cursor` | query | no |  | Valor de `pagination.next_cursor` de la respuesta anterior para obtener la página siguiente. |

## Respuestas

### 200 — Listado

```json
{
  "success": true,
  "data": [
    {
      "id": 1520,
      "external_id": "9b2f6c1e-7a44-4d0b-9a55-0f3c2a1d8e77",
      "document_type_id": "01",
      "document_type_description": "FACTURA ELECTRÓNICA",
      "number_full": "F001-1520",
      "series": "F001",
      "number": 1520,
      "filename": "20123456789-01-F001-1520",
      "date_of_issue": "2026-11-07",
      "total": 118.0,
      "currency_type_id": "PEN",
      "state_type_id": "05",
      "state_type_description": "Aceptado",
      "customer": {
        "id": 1,
        "name": "EMPRESA XYZ S.A.C.",
        "number": "20501973522",
        "email": "facturacion@xyz.com.pe",
        "phone": "014271148"
      },
      "user": {
        "id": 5,
        "name": "JUAN PEREZ"
      },
      "print_a4": "https://empresa.dominio/print/document/9b2f6c1e-7a44-4d0b-9a55-0f3c2a1d8e77/a4",
      "print_ticket": "https://empresa.dominio/print/document/9b2f6c1e-7a44-4d0b-9a55-0f3c2a1d8e77/ticket",
      "has_cdr": true,
      "download_cdr": "https://empresa.dominio/downloads/document/cdr/9b2f6c1e-7a44-4d0b-9a55-0f3c2a1d8e77",
      "created_at": "2026-11-07 10:11:11"
    }
  ],
  "pagination": {
    "next_cursor": "eyJkYXRlX29mX2lzc3VlIjoiMjAyNi0xMS0wNyIsImlkIjoxNTIwfQ",
    "has_more": true
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/documents/records-scroll"></div>
