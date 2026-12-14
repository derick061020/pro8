---
title: Reporte Inventario
description: "Mira el stock de hoy de tus productos en cada almacén, con su precio, costo y ganancia; filtra los que están en cero, en negativo o por debajo de su stock mínimo, y descárgalo en Excel o PDF."
sidebar_position: 6
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-clipboard-list"></i> Reporte Inventario

El Reporte Inventario es la foto de tu stock de hoy: cuánto tienes de cada producto, en qué almacén, y cuánto vale. Úsalo para saber qué reponer y para contar tu mercadería.

Haz clic en **Inventario** en el menú lateral y luego en **Reporte Inventario**:

<img class="only-light" src="img/reporte-inventario.png" alt="Reporte Inventario con Mostrar/Ocultar filtros (1), Almacen (2), Por stock (3), Exportar PDF y Exportar Excel (4), el Stock mínimo y el Stock actual (5), la Ganancia por unidad (6) y la Ganancia Total (7)">
<img class="only-dark" src="img/reporte-inventario-dark.png" alt="Reporte Inventario con Mostrar/Ocultar filtros (1), Almacen (2), Por stock (3), Exportar PDF y Exportar Excel (4), el Stock mínimo y el Stock actual (5), la Ganancia por unidad (6) y la Ganancia Total (7)">

1. **Mostrar/Ocultar filtros:** Agrega más filtros: **Categorias**, **Marcas**, **Estado** (habilitados o inhabilitados) y **Rango de fechas** de vencimiento. Con **Descripción** y **Modelo** agregas esas columnas.
2. **Almacen:** Elige uno, o **Todos**. Al elegirlo, el reporte aparece.
3. **Por stock:** Filtra los productos:
   - **Stock < 0** y **Stock = 0:** Los que se vendieron de más o se acabaron.
   - **0 < Stock <= Stock mínimo:** Los que debes reponer.
   - **Stock > Stock mínimo:** Los que están bien.
4. **Exportar PDF** y **Exportar Excel:** Descargan el reporte (ver abajo).
5. **Stock mínimo** y **Stock actual:** El mínimo que pusiste en el [producto](/docs/app/productos/registrar-un-producto#1-llena-los-datos-principales) y lo que hay hoy.
6. **Ganancia:** Precio de venta menos costo, por unidad; por ejemplo, S/ 3.20 − S/ 2.40 = **S/ 0.80**.
7. **Ganancia Total:** La ganancia por unidad por el stock actual; por ejemplo, S/ 0.80 × 10 = **S/ 8.00**.

El **Costo** es el **Precio Unitario** de compra del producto. Si un producto no tiene costo registrado, su ganancia es igual al precio de venta.

---

## <i class="ti ti-download"></i> Descarga el reporte

Al pulsar **Exportar Excel** o **Exportar PDF**, el sistema dice *"El reporte se esta procesando; puede ver el proceso en bandeja de descargas."*

Cuando está listo, arriba aparece el ícono de descarga, junto a las notificaciones. Haz clic en él para abrir la **Bandeja de descargas** y descargar tu archivo.

La descarga usa el **Almacen**, **Por stock**, la categoría, la marca y el estado que elegiste.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Un producto no aparece en el reporte.**
Solo salen los productos con stock: los servicios y los packs no aparecen. Revisa también el filtro **Por stock** y el **Estado**.

**Un producto con stock negativo muestra una ganancia total positiva.**
La **Ganancia Total** no toma en cuenta el signo del stock. Corrige primero el stock negativo con un [ajuste](/docs/app/inventario/ajustar-el-stock) o una compra.

**¿Cómo veo el historial de un producto?**
En el [Reporte Kardex](/docs/app/inventario/reporte-kardex).
