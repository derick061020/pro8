---
title: Crédito bancario
description: "Registra un préstamo de tu banco con su interés y sus cuotas, para que el dinero recibido salga en tu Balance y lo que debes en Cuentas por pagar."
sidebar_position: 10
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-building-bank"></i> Crédito bancario

Si tu banco te presta dinero, regístralo aquí con su interés y su calendario de cuotas. Así el dinero que recibiste aparece en la cuenta bancaria donde te lo depositaron, y lo que debes queda en [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar).

:::info Antes de empezar
La cuenta donde recibiste el préstamo debe estar registrada en el [Destinos de cobro](/docs/app/configuracion/general/destinos-de-cobro).
:::

---

## <i class="ti ti-file-plus"></i> Registra el préstamo

Haz clic en **Finanzas** en el menú lateral, luego en **Credito Bancario**, y pulsa **Nuevo**.

<img class="only-light" src="img/credito-formulario.png" alt="Formulario Nuevo Prestamo Bancario con Cuenta (1), Número (2), Fec Emisión (3), Agregar detalle (4), el total, el interés y el total a pagar (5), las cuotas con su Fecha y Monto (6), Agregar cuota (7) y Generar (8)">
<img class="only-dark" src="img/credito-formulario-dark.png" alt="Formulario Nuevo Prestamo Bancario con Cuenta (1), Número (2), Fec Emisión (3), Agregar detalle (4), el total, el interés y el total a pagar (5), las cuotas con su Fecha y Monto (6), Agregar cuota (7) y Generar (8)">

1. **Cuenta:** La cuenta bancaria donde recibiste el dinero; por ejemplo, **BCP Cuenta corriente**. El **Tipo comprobante** es **Prestamo**.
2. **Número:** El número del préstamo; por ejemplo, `146`. Solo admite **números**, sin letras ni guiones. Al lado eliges la **Moneda**.
3. **Fec Emisión:** El día en que recibiste el préstamo.
4. **Agregar detalle:** Abre una ventana donde escribes:
   - **Descripción:** Para qué es; por ejemplo, `Préstamo para capital de trabajo, 3 cuotas mensuales`.
   - **Interes a pagar:** El interés total; por ejemplo, `1200`.
   - **Total otorgado:** Lo que te depositó el banco; por ejemplo, `15000`.
   - **Total a pagar:** Lo calcula el sistema: lo otorgado más el interés.
5. **Total, Total Interes y Total a Pagar:** El resumen del préstamo. En el ejemplo, debes S/ 16,200.
6. **Cuotas:** La **Fecha** y el **Monto** de cada cuota, según tu cronograma del banco; por ejemplo, 3 cuotas de `5400`.
7. **Agregar cuota:** Suma otra fila al calendario. Con el tacho rojo quitas una.
8. **Generar:** Registra el préstamo. Verás *"Prestamo Bancario registrado"* con **Ir al listado** y **Nuevo Prestamo Bancario**.

:::warning Advertencia
El sistema no revisa que las cuotas sumen el **Total a Pagar**. Compáralas con tu cronograma antes de pulsar **Generar**.
:::

---

## <i class="ti ti-arrow-forward"></i> Qué pasa después

- En el [Balance](/docs/app/finanzas/balance), lo otorgado (S/ 15,000) suma en la columna **P. Bancarios** de la cuenta donde lo recibiste.
- En [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar), con **Todos** en **Sucursal**, el préstamo aparece con el **Total a Pagar** (S/ 16,200) como deuda.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Al pulsar Generar dice "El campo loan reason id es obligatorio".**
El formulario no terminó de cargar: el **Tipo comprobante** está vacío y el **Tipo de cambio** en `0`. Recarga la página y vuelve a llenarlo.

**Al pulsar Generar dice "Server Error".**
Revisa el **Número**: solo admite dígitos. Por ejemplo, escribe `146` en vez de `PR-146`.
