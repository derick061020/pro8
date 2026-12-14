---
title: Crear y editar productos
sidebar_label: 2. Crear y editar productos
icon: package
sidebar_position: 2
description: "Cómo crear y editar productos en la app Búho: foto, códigos, precio de venta, stock, afectación IGV, categoría, precio de compra y margen de ganancia."
updated: 2026-11-11
---

# Crear y editar productos

Tus productos son los que eliges al vender, cotizar y comprar. Puedes crearlos desde el módulo **Productos** o con el **+** de una venta.

## 1. Abre Productos

Toca el módulo **Productos** en el inicio.

<img class="only-light" src="img/app-pro-productos.png" alt="Productos con el filtro Favoritos (1), las categorías (2) y cada producto con su código, precio y stock (3)">
<img class="only-dark" src="img/app-pro-productos-dark.png" alt="Productos con el filtro Favoritos (1), las categorías (2) y cada producto con su código, precio y stock (3)">

1. **Favoritos**: muestra solo los marcados con la **estrella**. Toca la estrella de un producto para marcarlo; los favoritos también tienen su filtro al vender.
2. **Categorías**: filtra por categoría.
3. Cada producto muestra su foto, código, precio y stock. Tócalo para editarlo.

Con el ícono de **ajustes** (arriba a la derecha) eliges ver la lista en **Grilla** o **Lista** y, en Pro, qué datos mostrar.

## 2. Crea un producto

Toca **+**. La pestaña **General** tiene los datos de venta:

<img class="only-light" src="img/app-pro-producto-nuevo.png" alt="Nuevo producto con la foto (1), el nombre y los códigos (2), el precio de venta y el stock inicial (3), la afectación IGV (4) y la categoría (5)">
<img class="only-dark" src="img/app-pro-producto-nuevo-dark.png" alt="Nuevo producto con la foto (1), el nombre y los códigos (2), el precio de venta y el stock inicial (3), la afectación IGV (4) y la categoría (5)">

1. **Foto**: tómala con la cámara o elígela de la galería. Se recorta en cuadrado.
2. **Nombre**, **Descripción**, **Código interno** y **Código de barras**. La app propone el código interno a partir del nombre; puedes cambiarlo. El código de barras se puede escanear con la cámara.
3. **Precio venta** y **Stock inicial**. En Pro también eliges la **unidad** y si el **precio incluye IGV**.
4. **Afectación IGV** (solo Pro): **Gravado**, **Exonerado** o **Inafecto**.
5. **Categoría**: elige una o crea otra con **+ Nueva**.

## 3. Agrega el precio de compra y el margen

En la pestaña **Compra**:

<img class="only-light" src="img/app-pro-producto-compra.png" alt="Pestaña Compra con el precio de compra (1), el margen de ganancia (2) y el precio de venta calculado (3)">
<img class="only-dark" src="img/app-pro-producto-compra-dark.png" alt="Pestaña Compra con el precio de compra (1), el margen de ganancia (2) y el precio de venta calculado (3)">

1. **Precio de compra**: lo que te cuesta el producto. En Pro indicas si incluye IGV.
2. **Margen de ganancia**: activa **Calcular el precio de venta desde el costo** y escribe el porcentaje de **Ganancia**.
3. **Precio de venta calculado**: se guarda en **General**. Si lo cambias ahí, el porcentaje se ajusta solo.

Toca **Crear producto**. Para editar uno existente, tócalo en la lista y al final toca **Guardar cambios**.

## Si no puedes guardar

| Mensaje | Qué hacer |
|---|---|
| *El nombre es requerido.* / *El código interno es requerido.* | Completa esos campos en **General**. |
| *El precio debe ser mayor a 0.* | Escribe el precio de venta. |
| *Para aplicar un margen de ganancia necesitas registrar el precio de compra.* | Completa el **Precio de compra** o desactiva el margen. |

:::note
La app no elimina productos. En **Lite** puedes corregir el stock al editar; en **Pro** el stock se ajusta con compras, ventas y el módulo **Inventario**.
:::
