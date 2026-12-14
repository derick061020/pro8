---
title: Libro Mayor
description: "Descarga en Excel el libro mayor de un mes: saldo anterior, movimientos y saldo final de caja, bancos, cuentas por cobrar, cuentas por pagar e inventario."
sidebar_position: 4
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-book"></i> Libro Mayor

El **Libro Mayor** resume en Excel cómo se movió cada cuenta de tu empresa en un mes: con cuánto empezó, cuánto entró y salió, y con cuánto terminó.

---

## <i class="ti ti-download"></i> Descarga el libro de un mes

Haz clic en **Contabilidad** en el menú lateral y luego en **Libro Mayor**:

<img class="only-light" src="img/libro-mayor.png" alt="Libro Mayor con Consultar Registro en 2026-10 (1) y Exporta Excel (2)">
<img class="only-dark" src="img/libro-mayor-dark.png" alt="Libro Mayor con Consultar Registro en 2026-10 (1) y Exporta Excel (2)">

1. **Consultar Registro:** El mes, como `2026-10`. La lista va desde el mes de tu primer comprobante electrónico hasta el del último. Empieza vacía: elige un mes.
2. **Exporta Excel:** Descarga el libro de ese mes.

El Excel tiene una fila por cuenta, ordenadas por nivel (**1 Activos**, **2 Pasivos**, **3 Patrimonio**, **4 Ingresos**…), con estas columnas:

| Columna | Qué es |
|---|---|
| **Cuenta contable** | El código y el nombre de la cuenta. |
| **Saldo anterior** | El saldo final del mes anterior. |
| **Débito** y **Crédito** | Lo que entró y salió en el mes. |
| **Saldo final** | Cómo terminó la cuenta. |

Las cuentas con movimiento salen de lo que ya registras en el sistema:

- **Caja** y cada **cuenta bancaria:** del [Balance](/docs/app/finanzas/balance).
- **Cuentas por cobrar clientes:** de tus [cuentas por cobrar](/docs/app/finanzas/cuentas-por-cobrar).
- **Cuentas por pagar a proveedores:** de tus [cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar).
- **Inventario de productos:** del [Kardex valorizado](/docs/app/inventario/kardex-valorizado).

:::warning Advertencia
El Libro Mayor del sistema es un resumen de apoyo. Tu contador debe revisarlo antes de usarlo en tu contabilidad.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Pulso Exporta Excel y sale un error.**
Elige primero un mes en **Consultar Registro**.

**La lista de meses está vacía.**
La lista se arma con las fechas de tus comprobantes electrónicos: aparece cuando emites el primero.
