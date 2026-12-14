---
title: Antes de empezar
description: "Ingresos diversos (aportes, préstamos recibidos, etc.) y consulta de movimientos de dinero (caja y bancos)."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Ingresos: antes de empezar

Ingresos diversos (aportes, préstamos recibidos, etc.) y consulta de **movimientos de dinero** (caja y bancos).

- **Crear** y **anular** ingresos: endpoints existentes `POST /api/finances/income` y `POST /api/finances/income/{id}/void` (incluidos aquí).
- **Listar, ver y editar**: API CRUD. La edición solo cambia datos que no mueven dinero (tipo, motivo, número, cliente y descripción de los ítems).
- **Movimientos**: `GET /api/finances/movements-scroll` y `movements-summary` (endpoints existentes) devuelven todas las entradas y salidas de dinero (ventas, notas de venta, ingresos, gastos, compras, transferencias...).

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

Estados (`state_type_id`): `01` registrado, `05` aceptado, `11` anulado.

- **Crear** y **anular**: `POST /api/incomes` y `POST /api/incomes/{id}/void` (recomendado: respuestas estándar, `201`/`409`/`422`). Los endpoints `POST /api/finances/income` y `.../void` siguen disponibles para la app y responden `200` con `success: false` ante reglas de negocio.
