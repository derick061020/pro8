---
title: Antes de empezar
description: "Notas de venta (documento interno, tipo 80, no se envía a SUNAT)."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Notas de venta: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

Notas de venta (documento interno, tipo `80`, no se envía a SUNAT). Flujo completo:
1. **Serie:** `GET /api/sale-note/series` (series `80` del establecimiento del usuario).
2. **Emitir:** `POST /api/sale-note`. Descuenta stock y registra los cobros enviados en `payments`.
3. **Cobros posteriores:** `POST /api/sale-notes/{id}/payments` (para ventas al crédito o pagos parciales). Cuando lo pagado cubre el total, la nota queda marcada como pagada.
4. **Consultar:** `GET /api/sale-note/find/{id}` o `GET /api/sale-note/lists`.
5. **Anular:** `POST /api/sale-notes/{id}/void`: devuelve el stock y libera lotes/series. No se puede si la nota ya se convirtió en factura o boleta (anula ese comprobante en su lugar).

Atención a la ruta: los endpoints existentes usan `sale-note` (singular) y los nuevos de la API CRUD `sale-notes` (plural).
