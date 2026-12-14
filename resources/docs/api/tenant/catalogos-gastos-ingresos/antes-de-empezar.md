---
title: Antes de empezar
description: "Catálogos simples que se usan al registrar gastos e ingresos."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Catálogos de gastos e ingresos (motivos, tipos, métodos): antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado (administrador o vendedor).

Catálogos simples que se usan al registrar gastos e ingresos. Todos comparten el mismo formato: listar (con `search`, `limit`, `cursor`), ver, crear, editar parcial y eliminar (`409` si el registro está en uso).

- **Motivos de gasto** → `expense_reason_id` del gasto.
- **Tipos de gasto** → `expense_type_id` (tipo de comprobante del gasto: factura, boleta, recibo, otros...).
- **Métodos de gasto** → catálogo antiguo de formas de pago de gastos (`expense_method_type_id`). Para pagos nuevos se recomienda el catálogo común `payment_method_type_id`.
- **Motivos de ingreso** → `income_reason_id`.
- **Tipos de ingreso** → `income_type_id`.

**GET /api/finances/tables** (al final de esta sección) devuelve todos estos catálogos de una vez, junto con los métodos de pago, destinos (caja/cuentas), monedas y la caja abierta del usuario.
