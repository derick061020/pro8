---
title: Antes de empezar
description: "Compras a proveedores."
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Compras: antes de empezar

**Quién puede usarlo:** cualquier usuario autenticado. Un administrador accede a todos los registros; un vendedor solo a los que registró él (o en los que figura como vendedor). Si el registro existe pero es de otro vendedor responde `403`.

Compras a proveedores. Flujo completo:
1. **Catálogos:** `GET /api/purchases/tables` (tipos de documento permitidos).
2. **Registrar:** `POST /api/purchases`: registra la compra y **suma el stock** de sus ítems en el almacén indicado. No registra pagos.
3. **Pagos:** `POST /api/purchases/{id}/payments` (uno o varios, parciales o totales).
4. **Consultar:** `GET /api/purchases/{id}` (API CRUD, con pagos y saldo), `GET /api/purchases/records-scroll` (listado paginado) o `GET /api/purchase/find/{id}` (formato de impresión).
5. **Corregir:** solo se editan `observation` y `date_of_due`. Para corregir ítems, montos o proveedor: **anula** (revierte stock, lotes y costo promedio) y registra otra compra. Una compra anulada se puede **eliminar**.

**Permisos adicionales del usuario** (se activan en *3. Usuarios*): editar exige `edit_purchase`, anular `annular_purchase` y eliminar `delete_purchase`. Sin el permiso responde `403`.
