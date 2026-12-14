---
title: Antes de empezar
description: "Cotizaciones a clientes."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Cotizaciones: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

Cotizaciones a clientes. Flujo completo:
1. **Crear:** `POST /api/quotations`. El número se asigna automáticamente (`COT-<n>`).
2. **Consultar:** `GET /api/quotations/records-scroll`, `GET /api/quotations/list` o `GET /api/quotation/find/{id}`.
3. **Editar:** `PUT /api/quotations/{id}` (API CRUD): reemplaza cabecera e ítems; no cambia serie, número, usuario ni estado.
4. **Estado:** `POST /api/quotations/{id}/state` y **anular:** `POST /api/quotations/{id}/void`.

Estados de cotización (`state_type_id`): `01` registrado, `05` aceptado, `09` rechazado, `11` anulado. Una cotización anulada no se puede editar ni reactivar.
