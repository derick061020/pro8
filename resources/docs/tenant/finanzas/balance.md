---
title: Balance
description: "Mira cuánto dinero entró y salió de tu caja y de cada cuenta bancaria en un periodo, el saldo de cada una, y transfiere dinero entre ellas."
sidebar_position: 8
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-scale"></i> Balance

El **Balance** te muestra, en una sola tabla, cuánto dinero entró y salió de tu **caja** y de cada **cuenta bancaria** en un periodo, separado por origen (ventas, compras, gastos…), y con qué **saldo** quedó cada una.

---

## <i class="ti ti-table"></i> 1. Revisa el balance del periodo

Haz clic en **Finanzas** en el menú lateral y luego en **Balance**. Pulsa **Mostrar filtros**.

<img class="only-light" src="img/balance-lista.png" alt="Balance con Periodo (1), Moneda (2), Transferir entre cuentas (3), Buscar (4), Exportar PDF (5), el saldo inicial de cada cuenta (6), las columnas de ingresos y egresos (7) y el Saldo (8)">
<img class="only-dark" src="img/balance-lista-dark.png" alt="Balance con Periodo (1), Moneda (2), Transferir entre cuentas (3), Buscar (4), Exportar PDF (5), el saldo inicial de cada cuenta (6), las columnas de ingresos y egresos (7) y el Saldo (8)">

1. **Periodo:** **Por mes**, **Entre meses**, **Por fecha** o **Entre fechas**. Se filtra por la **fecha del pago**. Al entrar muestra el mes actual.
2. **Moneda:** Con **Soles** ves todo convertido a soles; con **Dolares**, solo lo que cobraste o pagaste en dólares.
3. **Transferir entre cuentas:** Pasa dinero de una cuenta a otra (paso 2).
4. **Buscar:** Aplica los filtros.
5. **Exportar PDF** y **Exportar Excel**: Descargan el balance.
6. **S. Inicial:** Con cuánto empieza cada cuenta el periodo:
   - **Cuentas bancarias:** El saldo inicial que configuraste en [Destinos de cobro](/docs/app/configuracion/general/destinos-de-cobro), más todo lo que se movió antes del periodo.
   - **CAJA GENERAL:** Suma las cajas que estuvieron activas en el periodo (por ejemplo, "CAJA GENERAL (2 cajas)"): su fondo de apertura más lo que movieron antes del periodo.
7. **Ingresos y egresos:** Una columna por origen, solo con lo del periodo:
   - Entra dinero: **CPE** (boletas y facturas), **N. Venta**, **Cotización**, **Contrato**, **S. Técnico**, **Ingresos** (los [ingresos diversos](/docs/app/finanzas/ingresos-diversos)) y **P. Bancarios** (lo que recibiste de un [crédito bancario](/docs/app/finanzas/credito-bancario)).
   - Sale dinero: **Compras** (también las liquidaciones de compra), **Gastos** y **Pago P. Bancarios** (las cuotas que pagaste).
   - **Traspasos:** Lo que entró o salió de la cuenta con **Transferir entre cuentas** (paso 2).
8. **Saldo:** El **S. Inicial**, más lo que entró, menos lo que salió. En la **CAJA GENERAL** es el efectivo que debía haber en las cajas al cierre del periodo, como en su arqueo. En **Totales** ves la suma de todas tus cuentas.

En la **CAJA GENERAL** solo cuenta el efectivo. Si un cobro con Yape, tarjeta o transferencia se registró con destino caja, aparece en una fila gris aparte, **Registrado con destino caja (no es efectivo, no suma)**, que no entra en los totales. Corrige el destino de esos pagos.

Con **Dolares**, la caja suma solo los billetes en dólares, sin convertir los soles.

---

## <i class="ti ti-arrows-left-right"></i> 2. Transfiere dinero entre cuentas

Úsalo cuando el dinero cambia de lugar sin que entre ni salga del negocio; por ejemplo, cuando depositas en el banco el efectivo de la caja.

Pulsa **Transferir entre cuentas**.

<img class="only-light" src="img/balance-transferir.png" alt="Ventana Transferencia entre cuentas con Origen (1), Destino (2), Cantidad (3), Monto a transferir (4) y Transferir (5)">
<img class="only-dark" src="img/balance-transferir-dark.png" alt="Ventana Transferencia entre cuentas con Origen (1), Destino (2), Cantidad (3), Monto a transferir (4) y Transferir (5)">

1. **Origen:** De dónde sale el dinero: una caja abierta o una cuenta bancaria.
2. **Destino:** A dónde va; por ejemplo, **BCP Cuenta corriente**.
3. **Cantidad:** Cuánto transfieres; por ejemplo, `300`.
4. **Monto a transferir:** Lo calcula el sistema. Si las cuentas tienen monedas distintas, convierte el monto.
5. **Transferir:** Registra la transferencia. El sistema confirma "Traspaso registrado." y el balance se actualiza: el monto aparece en la columna **Traspasos** de las dos cuentas.

:::note Nota
- Solo puedes usar una caja **abierta**; tampoco se usan las cuentas inactivas.
- No puedes transferir más de lo que tiene el origen. Por ejemplo: "La caja tiene S/ 120.00 en efectivo; no alcanza para traspasar S/ 300.00."
- Entre monedas distintas necesitas el tipo de cambio del día.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Por qué el saldo de la caja no coincide con el efectivo del cajón?**
La **CAJA GENERAL** junta todas las cajas activas en el periodo. Lo que hay en el cajón de un turno lo ves en el [cierre de caja](/docs/app/finanzas/caja-general#3-cierra-la-caja). Revisa también la fila gris de cobros que no son efectivo.

**No veo mi caja en Origen.**
Solo aparecen las cajas **abiertas**, con su referencia y la fecha de apertura; por ejemplo, "Caja 0001 · abierta 15/10/2026".
