---
title: Antes de empezar
description: "Catálogos para emitir guías de remisión"
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Guías: conductores, vehículos, transportistas: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Catálogos para emitir guías de remisión:
- **Conductores** (`drivers`): choferes con documento y licencia. Número de documento único.
- **Vehículos** (`transports`): placa única, marca, modelo y TUC (certificado de habilitación vehicular).
- **Transportistas** (`dispatchers`): empresas de transporte, solo con RUC.

Todos admiten `is_default` (uno solo por catálogo) e `is_active`.

Endpoints existentes incluidos: `GET /api/dispatch-carrier/records` (guías de remisión transportista emitidas) y `POST /api/dispatch-carrier` (emitir guía transportista, tipo `31`).
