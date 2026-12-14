---
title: Antes de empezar
description: "Gastos diversos (servicios, alquileres, etc.) con sus pagos."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Gastos: antes de empezar

Gastos diversos (servicios, alquileres, etc.) con sus pagos.

- **Crear** y **anular** se hacen con los endpoints existentes `POST /api/finances/expense` y `POST /api/finances/expense/{id}/void` (incluidos aquí).
- **Listar, ver y editar** usan la API CRUD. La edición solo cambia datos que **no mueven dinero** (tipo, motivo, número, proveedor y descripción de los ítems). Para corregir montos: anula el gasto y regístralo de nuevo, o ajusta sus pagos con los endpoints de pagos.

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

Estados (`state_type_id`): `01` registrado, `05` aceptado, `11` anulado.

- **Crear** y **anular**: `POST /api/expenses` y `POST /api/expenses/{id}/void` (recomendado: respuestas estándar, `201`/`409`/`422`). Los endpoints `POST /api/finances/expense` y `.../void` siguen disponibles para la app y responden `200` con `success: false` ante reglas de negocio.
