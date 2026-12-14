---
title: Ver compra para impresión
description: "Devuelve la compra en formato de impresión (proveedor, totales, ítems, leyendas)."
sidebar_position: 12
sidebar_label: GET Ver compra para impresión
---

# Ver compra para impresión

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--get">GET</span> <code>/api/purchase/find/{purchase_id}</code></p>

**Autenticación:** Bearer del usuario del tenant (`Authorization: Bearer <api_token>`).

Devuelve la compra en formato de impresión (proveedor, totales, ítems, leyendas). Un vendedor solo accede a las suyas (`404` si no).

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

## Parámetros

| Parámetro | Dónde | Obligatorio | Ejemplo | Descripción |
|---|---|---|---|---|
| `purchase_id` | ruta | sí | `1` |  |

## Respuestas

### 200 — Compra

```json
{
  "data": {
    "series": "F001",
    "number": "4587",
    "document_type_id": "01",
    "date_of_issue": "2026-11-07",
    "time_of_issue": "09:30:00",
    "currency_type_id": "PEN",
    "supplier_name": "DISTRIBUIDORA DEL SUR S.A.C.",
    "supplier_number": "20456789123",
    "total_taxed": 100.0,
    "total_igv": 18.0,
    "total": 118.0,
    "items": [],
    "legends": []
  }
}
```

### 404 — No encontrada

```json
{
  "success": false,
  "message": "No se encontró la compra solicitada."
}
```

## Pruébalo

Prueba este endpoint con tu empresa y tu token: elige la URL en **Servers**, pega el token en **Authorize** y haz clic en **Try it out**.

<div class="docs-try" data-method="get" data-path="/api/purchase/find/{purchase_id}"></div>
