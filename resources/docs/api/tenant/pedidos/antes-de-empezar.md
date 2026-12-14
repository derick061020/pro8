---
title: Antes de empezar
description: "Pedidos de clientes."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Pedidos: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

Pedidos de clientes. **El pedido descuenta el stock** de sus ítems al registrarse. Flujo completo:
1. **Crear:** `POST /api/order-notes`. Número automático `PD-<n>`.
2. **Consultar:** `GET /api/order-notes/{id}` (API CRUD) o `GET /api/order-notes/lists`.
3. **Editar:** `PUT /api/order-notes/{id}` (API CRUD): cabecera e ítems; el stock se ajusta línea por línea (las líneas quitadas devuelven su stock).
4. **Anular:** `POST /api/order-notes/{id}/void`: devuelve el stock.

Un pedido que ya generó un comprobante o una nota de venta vigente **no se puede editar ni anular** (`409`).
