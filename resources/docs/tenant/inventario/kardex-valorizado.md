---
title: Kardex valorizado
description: "Mira cuántas unidades vendiste de cada producto en un periodo, cuánto te costaron y cuánto ganaste, y descarga el formato 13.1 de SUNAT del inventario permanente valorizado."
sidebar_position: 7
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-coins"></i> Kardex valorizado

El kardex valorizado pone en soles lo que vendiste: cuántas unidades salieron de cada producto en un periodo, cuánto te costaron y cuánto ganaste. También descarga el **Formato SUNAT 13.1**, el registro de inventario permanente valorizado.

Haz clic en **Inventario** en el menú lateral y luego en **Kardex valorizado**:

<img class="only-light" src="img/kardex-valorizado.png" alt="Kardex valorizado con Periodo (1), Mes de (2), Sucursal (3), Buscar Producto (4), Buscar (5), Exportar Excel (6), las Unidades físicas vendidas (7), la Unidad valorizada (8), el Stock por almacén (9) y el Formato SUNAT 13.1 del producto (10)">
<img class="only-dark" src="img/kardex-valorizado-dark.png" alt="Kardex valorizado con Periodo (1), Mes de (2), Sucursal (3), Buscar Producto (4), Buscar (5), Exportar Excel (6), las Unidades físicas vendidas (7), la Unidad valorizada (8), el Stock por almacén (9) y el Formato SUNAT 13.1 del producto (10)">

1. **Periodo:** **Por mes**, **Entre meses**, **Por fecha** o **Entre fechas**.
2. **Mes de:** El mes o las fechas; por defecto, el mes actual.
3. **Sucursal:** De qué sucursal son las ventas.
4. **Buscar Producto:** Opcional. Sin producto, ves todos.
5. **Buscar:** Muestra el reporte.
6. **Exportar Excel:** Descarga el reporte.
7. **Unidades físicas vendidas:** Lo que vendiste en el periodo con boletas, facturas y notas de venta; por ejemplo, `7` Inca Kola.
8. **Unidad valorizada:** Lo que ganaste: el total vendido menos el **Costo de producto**.
9. **Stock:** Pulsa para ver el stock y el precio en cada almacén.
10. **Exportar:** Descarga el **Formato SUNAT 13.1** de ese producto en Excel.

---

## <i class="ti ti-calculator"></i> Cómo se calcula cada columna

Con el ejemplo de la **Inca Kola 500 ml**: vendiste 7 a S/ 2.50, y te cuesta S/ 1.80.

| Columna | Cálculo | Ejemplo |
|---|---|---|
| **Unidades físicas vendidas** | Unidades vendidas en el periodo. | `7` |
| **Costo unitario** | El **Precio Unitario** de compra que tiene hoy el producto. | `1.80` |
| **Costo de producto** | Unidades vendidas × costo unitario. | 7 × 1.80 = `12.60` |
| **Unidad valorizada** | Total vendido − costo de producto. | 17.50 − 12.60 = `4.90` |
| **Costo ponderado** | El costo promedio de tus compras del producto. Si nunca lo compraste en el sistema, sale `0.00`. | `0.00` |

:::note Nota
El **Costo unitario** es el precio de compra de hoy, no el de la fecha de cada venta. Si cambiaste el costo del producto, la ganancia de meses anteriores también cambia.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Un producto sale con 0 unidades vendidas.**
No tuvo ventas en el periodo y la sucursal que elegiste. Los ingresos, salidas y traslados no cuentan: solo las ventas.

**¿Qué es el Formato SUNAT 13.1?**
Es el registro de inventario permanente valorizado, uno de los libros que piden a algunas empresas según su nivel de ventas. Consulta con tu contador si debes llevarlo.

**¿Dónde veo las entradas y salidas una por una?**
En el [Reporte Kardex](/docs/app/inventario/reporte-kardex).
