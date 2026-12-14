---
title: Antes de empezar
description: "Pagos de comprobantes"
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Pagos de comprobantes y pagos recibidos: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

**Pagos de comprobantes:** registran cobros (totales o parciales) de facturas y boletas emitidas al crédito o con saldo pendiente. Cada pago entra al destino indicado (caja o cuenta) y, cuando el saldo llega a cero, el crédito pendiente de la caja se marca como cobrado.

**Pagos recibidos (Yape / Plin):** bandeja compartida de notificaciones de pago capturadas por un equipo del negocio. Flujo: el equipo **registra** cada pago → cualquier usuario lo ve en la **bandeja** → un usuario lo **reclama** asignándolo a un comprobante (se crea el pago del comprobante) o lo **descarta**.

Estados (`status`): `pending` (por asignar), `matched` (asignado a un comprobante), `discarded` (descartado).
