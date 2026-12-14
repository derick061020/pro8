---
title: Movimientos y Transacciones
description: "Revisa todo el dinero que entró y salió en un periodo, de tus cajas y de tus cuentas bancarias, y expórtalo a Excel."
sidebar_position: 2
last_update: 2026-11-05
version: Pro 9 (v9.5)
---

# <i class="ti ti-arrows-exchange"></i> Movimientos y Transacciones

**Movimientos** y **Transacciones** muestran el mismo listado: cada cobro y cada pago registrado en el sistema, sea en efectivo o por banco. Por ejemplo, las boletas y facturas cobradas, las compras pagadas, los gastos y los ingresos diversos.

La única diferencia es una columna:

- **Movimientos** te dice **qué** lo originó: una venta, una compra, un gasto.
- **Transacciones** te dice **a dónde** fue el dinero: la caja o la cuenta bancaria.

---

## <i class="ti ti-filter"></i> 1. Busca los movimientos de un periodo

Haz clic en **Finanzas** en el menú lateral y luego en **Movimientos**.

<img class="only-light" src="img/movimientos-lista.png" alt="Movimientos de ingresos y egresos con Periodo (1), Mes de (2), Última apertura de caja (3), Buscar (4), Exportar Excel (5), la columna Tipo (6), Ingresos y Gastos (7) y los totales del periodo (8)">
<img class="only-dark" src="img/movimientos-lista-dark.png" alt="Movimientos de ingresos y egresos con Periodo (1), Mes de (2), Última apertura de caja (3), Buscar (4), Exportar Excel (5), la columna Tipo (6), Ingresos y Gastos (7) y los totales del periodo (8)">

1. **Periodo:** **Por mes**, **Entre meses**, **Por fecha** o **Entre fechas**. Se filtra por la fecha del pago, no por la del comprobante.
2. **Mes de:** El mes que quieres ver; por ejemplo, `11/2026`. Cambia según el periodo que elijas.
3. **Última apertura de caja:** Muestra solo lo que entró y salió de **tu caja abierta**. Útil para revisar tu turno antes de cerrarlo.
4. **Buscar:** Aplica los filtros.
5. **Exportar Excel:** Descarga el listado con los mismos filtros.
6. **Tipo:** Qué originó el movimiento: **CPE** (boleta o factura), **NOTA DE VENTA**, **COMPRA**, **GASTO**, **INGRESO**, **COTIZACIÓN**, **SERVICIO TÉCNICO**, préstamos bancarios y otros.
7. **Ingresos** y **Gastos:** Cuánto entró o salió en cada movimiento. Los montos en dólares se muestran convertidos a soles.
8. **Totales:** La suma de **Ingresos**, de **Gastos** y el **Saldo** de **todo el periodo**, aunque la tabla muestre una página a la vez.

:::note Nota
El **Saldo** de cada fila es lo acumulado desde el inicio del periodo, en orden de fecha: lo que entró menos lo que salió hasta ese movimiento. Si ordenas la tabla por otra columna, cada fila conserva su saldo.
:::

La columna **Detalle** solo se llena en los [gastos](/docs/app/finanzas/gastos-diversos) e [ingresos diversos](/docs/app/finanzas/ingresos-diversos), con lo que anotaste en cada uno.

---

## <i class="ti ti-building-bank"></i> 2. Mira a dónde fue el dinero

Haz clic en **Finanzas** y luego en **Transacciones**. Los filtros son los mismos.

<img class="only-light" src="img/transacciones-lista.png" alt="Reporte de transacciones con la columna Destino (1): CAJA GENERAL para los cobros en efectivo y la cuenta del BCP para la compra F001-4587 (2)">
<img class="only-dark" src="img/transacciones-lista-dark.png" alt="Reporte de transacciones con la columna Destino (1): CAJA GENERAL para los cobros en efectivo y la cuenta del BCP para la compra F001-4587 (2)">

1. **Destino:** **CAJA GENERAL** si fue en efectivo, o el banco y la cuenta si fue por transferencia, tarjeta o depósito.
2. Por ejemplo, la compra **F001-4587** se pagó desde la cuenta corriente del BCP: sale como gasto de esa cuenta, no de la caja.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Qué diferencia hay con el reporte de la caja?**
El [reporte de caja](/docs/app/finanzas/caja-general#4-descarga-los-reportes) muestra un solo turno de un usuario. **Movimientos** junta todas las cajas y cuentas bancarias del periodo que elijas.

**No veo un comprobante que emití.**
Aquí solo aparecen los **pagos**. Una venta al crédito sin cobrar no sale hasta que registres el cobro; mientras tanto la ves en [Cuentas por cobrar](/docs/app/finanzas/cuentas-por-cobrar).

**Marqué Última apertura de caja y sigo viendo todo.**
No tienes una caja abierta. Sin caja abierta, esa casilla no filtra nada.
