---
title: Inventario
sidebar_label: 1. Inventario
icon: building-warehouse
sidebar_position: 1
description: "Cómo revisar el stock por almacén, trasladar productos entre almacenes y ajustar el stock después de un conteo en la app Búho Pro."
updated: 2026-11-11
---

# Inventario

En **Pro**, el módulo **Inventario** muestra el stock de cada almacén del facturador. Desde ahí trasladas productos a otro almacén y corriges el stock cuando el conteo físico no coincide.

## 1. Revisa el stock

Toca el módulo **Inventario** en el inicio.

<img class="only-light" src="img/app-pro-inventario.png" alt="Inventario con el almacén (1), los filtros de stock (2) y cada producto con su stock (3)">
<img class="only-dark" src="img/app-pro-inventario-dark.png" alt="Inventario con el almacén (1), los filtros de stock (2) y cada producto con su stock (3)">

1. **Almacén**: empieza en el de tu establecimiento. Tócalo para ver otro.
2. Filtros de stock: **Negativos**, **Sin stock**, **Bajo mínimo** y **Con stock**. **Limpiar filtro** vuelve a **Stock: Todos**.
3. Cada producto con su código, su unidad y su **stock** en ese almacén. Si está por debajo del stock mínimo, dice **Bajo el mínimo**.

Con la **lupa** buscas por nombre o código; escribe al menos 2 caracteres.

## 2. Mira el stock en cada almacén

Toca un producto.

<img class="only-light" src="img/app-pro-inventario-stock.png" alt="Stock del producto en cada almacén (1) y los botones Trasladar (2) y Ajustar stock (3)">
<img class="only-dark" src="img/app-pro-inventario-stock-dark.png" alt="Stock del producto en cada almacén (1) y los botones Trasladar (2) y Ajustar stock (3)">

1. **Stock por almacén**: el de tu establecimiento dice **Establecimiento actual**.
2. **Trasladar**: lo pasa a otro almacén (paso 3).
3. **Ajustar stock**: corrige el stock con lo que contaste (paso 4).

:::note Productos con lotes o series
La app no traslada ni ajusta productos que manejan lotes o series. Gestiona su stock desde el facturador web.
:::

## 3. Traslada a otro almacén

Toca **Trasladar**.

<img class="only-light" src="img/app-pro-inventario-traslado.png" alt="Trasladar producto con el almacén de origen (1), el de destino (2), la cantidad (3), el motivo (4) y el botón Trasladar (5)">
<img class="only-dark" src="img/app-pro-inventario-traslado-dark.png" alt="Trasladar producto con el almacén de origen (1), el de destino (2), la cantidad (3), el motivo (4) y el botón Trasladar (5)">

1. **Desde**: el almacén elegido en la lista, con lo disponible.
2. **Hacia**: el almacén de destino.
3. **Cantidad**: no puede pasar de lo disponible en el origen.
4. **Motivo** (opcional), por ejemplo *Reposición de tienda*.
5. Toca **Trasladar**. La app confirma *"Producto trasladado con éxito"*.

:::tip Varios productos a la vez
En la lista, **mantén presionado** un producto para empezar a seleccionar y toca los demás. Luego toca **Trasladar** abajo e indica la cantidad de cada uno.
:::

## 4. Ajusta el stock después de contar

Toca **Ajustar stock**.

<img class="only-light" src="img/app-pro-inventario-ajuste.png" alt="Ajuste de stock con el stock en sistema (1), el stock real contado (2), la salida que se registrará (3), la razón (4) y Confirmar ajuste">
<img class="only-dark" src="img/app-pro-inventario-ajuste-dark.png" alt="Ajuste de stock con el stock en sistema (1), el stock real contado (2), la salida que se registrará (3), la razón (4) y Confirmar ajuste">

1. **Stock en sistema**: lo que el facturador cree que tienes.
2. **Stock real contado**: lo que contaste en el almacén.
3. La app calcula la diferencia: un **ingreso** de ajuste si sobra o una **salida** si falta.
4. **Razón del ajuste** y, si quieres, un **Comentario** como *merma* o *rotura*.

Toca **Confirmar ajuste**. La app confirma *"Stock actualizado con éxito"*.

:::warning Stock actualizado
Si alguien vendió o movió el producto mientras ajustabas, la app avisa *"El stock cambió desde que abriste el producto"* y muestra el valor nuevo. Revisa tu conteo y confirma otra vez.
:::
