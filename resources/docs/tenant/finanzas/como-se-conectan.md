---
title: Cómo se conectan las pantallas de Finanzas
sidebar_label: Cómo se conectan
description: "De dónde sale cada cobro y cada pago, a qué caja o cuenta va, dónde ves lo que te deben y lo que debes, y qué reporte usar para cada pregunta."
sidebar_position: 0
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-route"></i> Cómo se conectan las pantallas de Finanzas

Finanzas no crea dinero por su cuenta: junta los **cobros** y **pagos** que registras en ventas, compras, gastos e ingresos, y te los muestra de distintas formas.

Cada cobro o pago tiene siempre un **método** (efectivo, transferencia, Yape…) y un **destino**: tu **caja** o una **cuenta bancaria**.

---

## <i class="ti ti-arrows-exchange"></i> De dónde viene cada movimiento

| Registras | Entra o sale | Dónde |
|---|---|---|
| Una boleta, factura o nota de venta cobrada | Entra | [Emitir boleta o factura](/docs/app/ventas/emitir-boleta-o-factura), [Notas de venta](/docs/app/ventas/notas-de-venta) |
| El cobro de una venta al crédito | Entra | [Cuentas por cobrar](/docs/app/finanzas/cuentas-por-cobrar) |
| Un ingreso que no es venta | Entra | [Ingresos diversos](/docs/app/finanzas/ingresos-diversos) |
| Un préstamo del banco | Entra | [Crédito bancario](/docs/app/finanzas/credito-bancario) |
| El pago de una compra | Sale | [Registrar una compra](/docs/app/compras/registrar-una-compra), [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar) |
| Un gasto (luz, honorarios, taxi…) | Sale | [Gastos diversos](/docs/app/finanzas/gastos-diversos) |
| Dinero que pasa de la caja al banco | Cambia de lugar | [Balance › Transferir entre cuentas](/docs/app/finanzas/balance#2-transfiere-dinero-entre-cuentas) |

:::note Nota
Todo cobro o pago necesita tu [caja abierta](/docs/app/finanzas/caja-general#1-abre-la-caja), aunque el dinero vaya al banco. Así queda dentro del turno de quien lo registró. Para pagar en **efectivo**, además, la caja debe tener suficiente efectivo.
:::

---

## <i class="ti ti-clock-dollar"></i> Lo que te deben y lo que debes

| Situación | Dónde la ves | Sale de la lista cuando… |
|---|---|---|
| Vendiste al crédito o te pagaron una parte | [Cuentas por cobrar](/docs/app/finanzas/cuentas-por-cobrar) | registras el último cobro |
| Compraste al crédito, o un gasto quedó con saldo | [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar) | registras el último pago |
| Tienes un préstamo bancario | [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar), con **Todos** en **Sucursal** | terminas de pagarlo |

Una venta al crédito no aparece en Movimientos ni en la caja hasta que registras el cobro: lo que no se cobró no es dinero recibido.

---

## <i class="ti ti-report-search"></i> Qué pantalla usar para cada pregunta

| Pregunta | Pantalla |
|---|---|
| ¿Cuadra el efectivo de mi turno? | [Caja general](/docs/app/finanzas/caja-general): cierre y arqueo |
| ¿Qué entró y salió en el mes, y qué lo originó? | [Movimientos](/docs/app/finanzas/movimientos-y-transacciones) |
| ¿A qué caja o cuenta fue cada pago? | [Transacciones](/docs/app/finanzas/movimientos-y-transacciones#2-mira-a-donde-fue-el-dinero) |
| ¿Quién registró un pago y con qué referencia? | [Pagos](/docs/app/finanzas/pagos) |
| ¿Cuánto tengo en cada caja y cuenta? | [Balance](/docs/app/finanzas/balance) |
| ¿Cuánto cobré con Yape, en efectivo o por transferencia? | [Ingresos y egresos por método de pago](/docs/app/finanzas/ingresos-y-egresos-por-metodo-de-pago) |

:::tip Consejo
**Movimientos**, **Transacciones**, **Pagos**, el **Balance** y el reporte por método de pago filtran por la **fecha del pago**, no por la del comprobante. Una factura de octubre cobrada en noviembre cuenta en noviembre.
:::

---

## <i class="ti ti-ban"></i> Si anulas un documento

Al anular una venta, una compra, un gasto o un ingreso, sus cobros o pagos **dejan de contar**: el dinero vuelve a salir o a entrar en la caja o cuenta donde se registró, y desaparece de Movimientos, Pagos y el Balance.
