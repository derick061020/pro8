---
title: Comisiones y utilidades
description: "Calcula la comisión de cada vendedor sobre su utilidad, sobre sus ventas o sobre sus cobranzas a tiempo, y mira la ganancia de cada producto vendido."
sidebar_position: 6
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-coin"></i> Comisiones y utilidades

En la tarjeta **Ventas/Comisiones** de la [pantalla de reportes](/docs/app/reportes/pantalla-de-reportes) calculas cuánto le corresponde a cada vendedor. Hay tres formas de comisión, cada una con su reporte:

| Reporte | La comisión se calcula sobre… | Se configura en |
|---|---|---|
| **Utilidad ventas** | La utilidad de lo que vendió cada usuario | **Comisiones › Vendedores** |
| **Ventas** | Los productos vendidos | **Comisiones › Productos** |
| **Cuentas pendientes** | Los cobros de ventas al crédito hechos a tiempo | **Comisiones › Cuentas pendientes** |

:::info Antes de empezar
Configura las comisiones de **Vendedores**, **Productos** y **Cuentas pendientes**: mira [Comisiones](/docs/app/configuracion/comisiones).
:::

---

## <i class="ti ti-chart-line"></i> Utilidad ventas

La comisión de cada vendedor sobre la **utilidad** de sus ventas: lo que vendió menos lo que le costó. El reporte carga solo, con el mes actual:

<img class="only-light" src="img/reporte-utilidad-ventas.png" alt="Utilidad ventas con cada vendedor (1), su Tipo comisión y Monto comisión (2), la Total utilidad (3) y el Total comisiones (4)">
<img class="only-dark" src="img/reporte-utilidad-ventas-dark.png" alt="Utilidad ventas con cada vendedor (1), su Tipo comisión y Monto comisión (2), la Total utilidad (3) y el Total comisiones (4)">

1. **Vendedor:** Solo salen los usuarios con una comisión configurada en **Comisiones › Vendedores**; por ejemplo, **Vendedor**.
2. **Tipo comisión** y **Monto comisión:** Por ejemplo, **Porcentaje** y `5.00`.
3. **Total utilidad:** Lo que vendió (comprobantes y notas de venta) menos el costo de los productos. El costo es el precio de compra del producto o, si no lo tiene, el de su última compra. Las notas de crédito restan.
4. **Total comisiones:** La comisión; por ejemplo, el 5 % de S/ 365.80 = **S/ 18.29**.

Las ventas se asignan a quien las **registró**. Con **Mostrar filtros** cambias el **Periodo** y la **Sucursal**; descárgalo con **Exportar PDF** o **Exportar Excel**.

---

## <i class="ti ti-receipt"></i> Ventas

Por cada usuario: **Cantidad transacciones**, **Ventas acumuladas** y **Total comisiones**. La comisión sale de los incentivos de cada producto (**Comisiones › Productos**):

- Con **Monto**, por cada unidad vendida; por ejemplo, S/ 0.50 por cada **Arroz Costeño Extra 5 kg**.
- Con **Porcentaje**, sobre el precio de venta; por ejemplo, el 2 % de cada **Aceite Primor 1 L**.

En **Tipo de usuario** eliges si las ventas se cuentan por quien las registró (**Registrado por**) o por el **Vendedor asignado**. Las notas de venta que se convirtieron en comprobante se cuentan una sola vez.

---

## <i class="ti ti-list-details"></i> Utilidad detallado

Una fila por cada producto vendido, con su **Precio compra**, su **Precio venta**, su **Ganancia unidad** y su **Ganancia total**. Elige el **Periodo** y, si quieres, la **Sucursal**, un producto o una **Categoría**, y pulsa **Buscar**: la tabla empieza vacía. Abajo, **TOTAL** suma la ganancia del periodo.

Incluye facturas, boletas y notas de venta. El precio de compra es el que tenía el producto cuando lo vendiste.

---

## <i class="ti ti-clock-dollar"></i> Cuentas pendientes

Una comisión por **cobrar a tiempo** las ventas al crédito. Por cada vendedor ves el **Monto de cobro fuera de fecha**, el **Monto de cobro comisionado**, el **Monto total de cobro efectuado** y la **Comisión**.

Un cobro se comisiona si se hizo hasta la fecha de vencimiento o, si activas **Restricción para deuda vencida** en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada) (pestaña **Extra**), hasta los **Días máximos de deuda vencida** después del vencimiento. Las ventas se asignan al **vendedor asignado** del comprobante.

:::warning Advertencia
Si **Restricción para deuda vencida** está desactivada, la **Comisión** sale siempre en `0.00`.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Un vendedor no aparece en Utilidad ventas.**
No tiene una comisión configurada en **Comisiones › Vendedores**.

**La utilidad de un producto sale en 0.**
El producto no tiene precio de compra ni compras registradas, así que el sistema no conoce su costo. Regístralo en la pestaña **Compra** del [producto](/docs/app/productos/registrar-un-producto#2-calcula-el-precio-desde-tu-costo).

**¿Qué tipo de comisión uso para Utilidad ventas?**
Usa **Porcentaje**: la comisión es ese porcentaje de la utilidad.
