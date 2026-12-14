---
title: Antes de empezar
description: "Guías de remisión electrónicas (GRE) remitente (09) y transportista (31)."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Guías de remisión: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Guías de remisión electrónicas (GRE) remitente (`09`) y transportista (`31`). Flujo completo:
1. **Catálogos:** *Series de guías*, *Catálogos de guías* y, para registrar conductores, vehículos y transportistas, la sección [Conductores, vehículos y transportistas](/docs/api/tenant/transporte). Para partir de un comprobante: *Datos de un comprobante para su guía*.
2. **Emitir:** `POST /api/dispatches` (registra, firma y genera el PDF; guarda `dispatch_external_id`).
3. **Enviar:** `POST /api/dispatches/send` → SUNAT devuelve un ticket.
4. **Consultar:** `POST /api/dispatches/status_ticket` hasta que quede aceptada (`05`) o rechazada.
5. **Consultar/descargar:** `GET /api/dispatch/find/{id}`, listados y la sección [Descargas](/docs/api/tenant/descargas) (modelo `dispatch`).
