---
title: Pagos
description: "Revisa cada cobro y cada pago del periodo con su método, su destino, su referencia y quién lo registró, y descárgalos en Excel."
sidebar_position: 7
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-receipt"></i> Pagos

**Pagos** lista cada cobro y cada pago registrado en el sistema: los cobros de tus ventas y los pagos de tus compras y gastos, además de los ingresos diversos.

Muestra los mismos movimientos que [Movimientos y Transacciones](/docs/app/finanzas/movimientos-y-transacciones), con más detalle de cada pago: la cuenta, la referencia y **quién lo registró**. Úsalo para revisar los pagos de tu equipo o buscar una transferencia.

---

## <i class="ti ti-filter"></i> Busca los pagos de un periodo

Haz clic en **Finanzas** en el menú lateral y luego en **Pagos**. Pulsa **Mostrar filtros**.

<img class="only-light" src="img/pagos-lista.png" alt="Pagos del mes que pasaron por bancos, con Periodo (1), Tipo (2), Destino (3), Buscar (4), Exportar Excel (5), las columnas Adquiriente (6), Tipo (7) y Responsable (8), y los totales en soles (9)">
<img class="only-dark" src="img/pagos-lista-dark.png" alt="Pagos del mes que pasaron por bancos, con Periodo (1), Tipo (2), Destino (3), Buscar (4), Exportar Excel (5), las columnas Adquiriente (6), Tipo (7) y Responsable (8), y los totales en soles (9)">

1. **Periodo:** **Por mes**, **Entre meses**, **Por fecha** o **Entre fechas**. Se filtra por la **fecha del pago**, no por la del comprobante. Al entrar muestra el mes actual.
2. **Tipo:** Para ver solo un tipo de documento: **COMPROBANTES (CPE)**, **NOTAS DE VENTA**, **COMPRAS**, **GASTOS**, **INGRESO** y otros.
3. **Destino:** **CAJA GENERAL**, **BANCOS, PASARELAS Y BILLETERAS** o una cuenta en particular; por ejemplo, para ver solo lo que pasó por tus bancos.
4. **Buscar:** Aplica los filtros.
5. **Exportar Excel**: Prepara el Excel con los mismos filtros. Cuando esté listo, descárgalo desde la [bandeja de descargas](/docs/app/reportes/bandeja-de-descargas).
6. **Adquiriente:** El cliente que te pagó o el proveedor al que pagaste, con su número de documento.
7. **Tipo:** Qué originó el pago: **CPE**, **NOTA DE VENTA**, **COMPRA**, **GASTO**, **INGRESO**, etc. Al lado, **Destino** y **Cuenta/Caja** dicen a qué caja o cuenta entró o de cuál salió.
8. **Responsable:** El usuario que registró el pago.
9. **Totales PEN** y **Totales USD:** La suma de los pagos de la página que ves.

:::warning Advertencia
Los totales suman **todos** los montos, sin restar los egresos: un cobro de S/ 500 y un gasto de S/ 280 dan S/ 780. Para saber cuánto entró y cuánto salió, usa [Movimientos](/docs/app/finanzas/movimientos-y-transacciones) o el [Balance](/docs/app/finanzas/balance).
:::

Si al registrar un pago adjuntaste el voucher, en **Referencia** aparece **Descargar**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Qué diferencia hay con Movimientos?**
Los dos muestran los mismos pagos. **Movimientos** separa lo que entró de lo que salió y calcula el saldo. **Pagos** agrega la referencia, el voucher y quién registró cada pago.

**No aparece un comprobante anulado.**
Es correcto: los pagos de los comprobantes anulados no se cuentan.
