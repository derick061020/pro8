---
title: Listar guías remitente por página
description: "Listado paginado por página de guías de remisión remitente (09), más recientes primero, con búsqueda por serie o número."
sidebar_position: 9
sidebar_label: GET Listar guías remitente por página
---

# Listar guías remitente por página

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/dispatches/records</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Listado paginado por página de guías de remisión **remitente** (`09`), más recientes primero, con búsqueda por serie o número. Para integraciones se recomienda *Listar guías con cursor*.

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor). **Atención:** este listado no filtra por vendedor.

**Formato de respuesta:** listado **paginado por página** `{data[], links: {first, last, prev, next}, meta: {current_page, last_page, per_page, total, ...}}`. Usa el query param `page` para avanzar.

Cada fila trae además indicadores de interfaz (`btn_*`); el ejemplo muestra los campos principales.

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `input` | query | no | `T001` | Serie o número (coincidencia parcial). |
| `page` | query | no | `1` | Número de página. |

## Respuestas

### 200 — Listado

```json
{
  "data": [
    {
      "id": 15,
      "external_id": "3f0e5a52-6c1b-4f0e-9d0a-1c2b3d4e5f60",
      "group_id": "01",
      "soap_type_id": "02",
      "date_of_issue": "2026-11-07",
      "number": "T001-15",
      "customer_id": 1,
      "customer_name": "EMPRESA XYZ S.A.C.",
      "customer_number": "RUC 20501973522",
      "sender_name": null,
      "sender_number": null,
      "receiver_name": null,
      "receiver_number": null,
      "user_id": 5,
      "user_name": "JUAN PEREZ",
      "date_of_shipping": "2026-11-07",
      "state_type_id": "05",
      "state_type_description": "Aceptado",
      "has_xml": true,
      "has_pdf": true,
      "has_cdr": true,
      "download_external_xml": "https://empresa.dominio/downloads/dispatch/xml/3f0e5a52-6c1b-4f0e-9d0a-1c2b3d4e5f60",
      "download_external_pdf": "https://empresa.dominio/downloads/dispatch/pdf/3f0e5a52-6c1b-4f0e-9d0a-1c2b3d4e5f60",
      "download_external_cdr": "https://empresa.dominio/downloads/dispatch/cdr/3f0e5a52-6c1b-4f0e-9d0a-1c2b3d4e5f60",
      "transfer_reason_type": {
        "id": "01",
        "active": 1,
        "description": "Venta"
      },
      "transfer_reason_description": "Venta",
      "documents": [],
      "sunat_error_response": null,
      "created_at": "2026-11-07 10:11:11",
      "updated_at": "2026-11-07 10:12:00"
    }
  ],
  "links": {
    "first": "https://empresa.dominio/api/dispatches/records?page=1",
    "last": "https://empresa.dominio/api/dispatches/records?page=3",
    "prev": null,
    "next": "https://empresa.dominio/api/dispatches/records?page=2"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 3,
    "path": "https://empresa.dominio/api/dispatches/records",
    "per_page": 20,
    "to": 1,
    "total": 55
  }
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/dispatches/records"></div>
