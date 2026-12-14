---
title: Descargar PDF, XML y CDR
description: Descarga el PDF, el XML firmado o el CDR de SUNAT de un comprobante con su external_id.
sidebar_position: 1
sidebar_label: GET PDF, XML y CDR
---

# Descargar PDF, XML y CDR

Son las mismas URLs que llegan en `links` al emitir el comprobante. **No requieren token**: basta el `external_id`.

| Archivo | Endpoint |
|---|---|
| PDF | `GET /downloads/document/pdf/{external_id}/{formato}` (`a4`, `a5` o `ticket`) |
| XML firmado | `GET /downloads/document/xml/{external_id}` |
| CDR de SUNAT (ZIP) | `GET /downloads/document/cdr/{external_id}` |

:::note
El CDR existe solo si el comprobante se envió a SUNAT. Las boletas lo tienen después de informarse en el resumen diario.
:::

## Pruébalo

Elige la URL de tu empresa en **Servers**, escribe el `external_id` y haz clic en **Try it out**.

### PDF

<div class="docs-try" data-method="get" data-path="/downloads/document/pdf/{external_id}/{formato}"></div>

### XML

<div class="docs-try" data-method="get" data-path="/downloads/document/xml/{external_id}"></div>

### CDR

<div class="docs-try" data-method="get" data-path="/downloads/document/cdr/{external_id}"></div>
