---
title: Ingresos y egresos por método de pago
sidebar_label: Ingresos y egresos por método de pago
description: "Mira cuánto cobraste y pagaste en un periodo con cada método de pago, como efectivo, transferencia o Yape, separado por ventas, compras y gastos."
sidebar_position: 9
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-credit-card"></i> Ingresos y egresos por método de pago

Este reporte responde a una pregunta: **¿cuánto entró y salió con cada método de pago?** Por ejemplo, cuánto cobraste en efectivo y cuánto por transferencia en el mes.

El [Balance](/docs/app/finanzas/balance) agrupa por caja o cuenta bancaria; este reporte agrupa por **método de pago**.

---

## <i class="ti ti-table"></i> Revisa el reporte

Haz clic en **Finanzas** en el menú lateral y luego en **Ingresos y Egresos - M. Pago**. Pulsa **Mostrar filtros**.

<img class="only-light" src="img/metodos-pago-lista.png" alt="Ingresos y egresos por métodos de pago con Periodo (1), Buscar (2), Exportar PDF (3), una fila por método de pago (4), las columnas de ingresos y egresos (5) y el Saldo (6)">
<img class="only-dark" src="img/metodos-pago-lista-dark.png" alt="Ingresos y egresos por métodos de pago con Periodo (1), Buscar (2), Exportar PDF (3), una fila por método de pago (4), las columnas de ingresos y egresos (5) y el Saldo (6)">

1. **Periodo:** **Por mes**, **Entre meses**, **Por fecha** o **Entre fechas**. Se filtra por la **fecha del pago**. Al entrar muestra el mes actual.
2. **Buscar:** Aplica los filtros.
3. **Exportar PDF** y **Exportar Excel**: Descargan el reporte.
4. **Métodos de pago:** Una fila por cada método de tu catálogo; por ejemplo, **Efectivo**, **Transferencia** o **Yape**. Los que no usaste en el periodo salen en cero.
5. **Ingresos y egresos:**
   - Entra dinero: **CPE** (boletas y facturas), **N. Venta**, **Cotización**, **Contrato**, **S. Técnico** e **Ingresos** (los [ingresos diversos](/docs/app/finanzas/ingresos-diversos)).
   - Sale dinero: **Compras** y **Gastos**.
6. **Saldo:** Lo que entró menos lo que salió con ese método. Al final de la tabla, **Totales** suma todos los métodos.

En el ejemplo, con **Transferencia** entraron S/ 500 de una factura y S/ 1,500 de un ingreso, y salieron S/ 1,950 de una compra y S/ 765.60 de gastos: el saldo es S/ -715.60.

:::note Nota
En **Efectivo**, la columna **Ingresos** también suma el **saldo inicial** con que abriste cada caja. Por eso el efectivo de este reporte puede ser mayor que el de la **CAJA GENERAL** en el Balance, que no cuenta ese fondo.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Salen métodos como "Crédito" o "A 30 días" siempre en cero.**
Son condiciones de pago, no formas de pago: una venta al crédito no es dinero recibido. Cuando te paguen, el cobro sale en el método con que te pagaron. Mira [Cuentas por cobrar](/docs/app/finanzas/cuentas-por-cobrar).

**¿Dónde veo cada pago por separado?**
En [Pagos](/docs/app/finanzas/pagos), filtrando por el periodo.
