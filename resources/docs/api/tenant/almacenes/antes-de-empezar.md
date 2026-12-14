---
title: Antes de empezar
description: "Almacén y establecimiento no son lo mismo, pero van de la mano"
sidebar_position: 0
sidebar_label: Antes de empezar
---

# Almacenes: antes de empezar

**Quién puede usarlo:** solo usuarios de tipo administrador (`type = admin`). Con el token de un vendedor responde `403`.

**Almacén y establecimiento no son lo mismo, pero van de la mano:**

- El **establecimiento** es la sucursal (dirección, código SUNAT, series). El **almacén** es donde se guarda el stock: el stock por producto y el kárdex se registran por `warehouse_id`.
- La relación es **1 a 1**: cada establecimiento tiene **un único almacén**, y cada almacén pertenece a un establecimiento (`establishment_id`).
- **El almacén se crea automáticamente** al crear el establecimiento con `POST /api/establishments`, y se renombra junto con él. **No necesitas crearlo aparte.**
- **No asumas que `warehouse_id` es igual a `establishment_id`.** Suelen coincidir, pero no siempre (por ejemplo, si se eliminó y volvió a crear un establecimiento). Obtén el almacén de un establecimiento con `GET /api/warehouses?establishment_id=<id>`.
- No existe eliminar almacén: el stock y el kárdex dependen de él.

El `warehouse_id` es el que se usa en los ítems de compras, pedidos e inventario para indicar de dónde sale o a dónde entra el stock.
