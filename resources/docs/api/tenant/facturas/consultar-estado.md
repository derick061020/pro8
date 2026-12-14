---
title: Consultar estado de un comprobante
description: Devuelve el estado de un comprobante en SUNAT y sus enlaces de descarga, buscándolo por serie y número.
sidebar_position: 43
sidebar_label: POST Consultar estado
---

# Consultar estado de un comprobante

<p class="docs-endpoint"><span class="docs-http-method docs-http-method--post">POST</span> <code>/api/documents/status</code></p>

**Autenticación:** no requiere token.

Sirve para facturas, boletas y notas. Busca el comprobante por su serie y número (`F001-26`); opcionalmente, también por su `external_id`.

## Respuesta

- `data.status_id` y `data.status`: estado actual (`01` registrado, `03` enviado, `05` aceptado, `07` observado, `09` rechazado, `11` anulado).
- `links`: URLs del XML, PDF y CDR.

## Pruébalo

Prueba este endpoint con tu empresa: elige la URL en **Servers** y haz clic en **Try it out**.

<div class="docs-try" data-method="post" data-path="/api/documents/status" data-example="consultar_estado_de_un_comprobante"></div>
