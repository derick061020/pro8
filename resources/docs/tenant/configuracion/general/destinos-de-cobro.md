---
title: Destinos de cobro
description: "Registra tus cuentas bancarias, billeteras como Yape, pasarelas de pago y tarjetas de la empresa para elegir a dónde entra cada cobro y de dónde sale cada pago."
sidebar_position: 1
last_update: 2026-11-24
version: Pro 9 (v9.5)
---

# <i class="ti ti-building-bank"></i> Destinos de cobro

Un **destino de cobro** es cada lugar donde entra o sale tu dinero, aparte de la caja: tu cuenta del BCP, tu Yape, tu pasarela de pagos o la tarjeta de crédito de la empresa. Al cobrar eliges a cuál entró el dinero, y al pagar un gasto, de cuál salió. Así cuadras cada uno con su estado de cuenta.

---

## <i class="ti ti-list-details"></i> 1. Revisa tus destinos

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **General**, elige **Destinos de cobro**:

<img class="only-light" src="img/cfg-destinos.png" alt="Destinos y orígenes de dinero con Nuevo (1), los destinos BCP Cuenta corriente, Yape Comercial Andina, Tarjeta BBVA empresa y BBVA Cuenta en dólares con su Tipo (2), Uso (3), Sucursal (4) y Dónde se cuadra (5), y Editar (6)">
<img class="only-dark" src="img/cfg-destinos-dark.png" alt="Destinos y orígenes de dinero con Nuevo (1), los destinos BCP Cuenta corriente, Yape Comercial Andina, Tarjeta BBVA empresa y BBVA Cuenta en dólares con su Tipo (2), Uso (3), Sucursal (4) y Dónde se cuadra (5), y Editar (6)">

1. **Nuevo:** Registra un destino (paso 2).
2. **Tipo:** **Cuenta bancaria**, **Billetera digital**, **Pasarela de pago** o **Tarjeta de la empresa**.
3. **Uso:** **Cobros y pagos**, **Solo cobros** o **Solo pagos**.
4. **Sucursal:** La sucursal que lo usa, o **Todas**.
5. **Dónde se cuadra:** Con qué documento compruebas su saldo; por ejemplo, la cuenta bancaria con el estado de cuenta del banco.
6. **Editar:** Cambia sus datos o sube su logotipo.

---

## <i class="ti ti-plus"></i> 2. Registra un destino

Pulsa **Nuevo**:

<img class="only-light" src="img/cfg-destino.png" alt="Ventana Editar Cuenta Bancaria con Tipo de cuenta Cuenta bancaria (1), Banco (2), Descripción BCP Cuenta corriente (3), Número y Moneda (4), CCI y Saldo inicial (5), ¿Para qué se usa? con Recibe cobros y Permite pagos (6), Visualizar en el pdf al generar comprobantes (7), Sucursal (8) y Logotipo (9)">
<img class="only-dark" src="img/cfg-destino-dark.png" alt="Ventana Editar Cuenta Bancaria con Tipo de cuenta Cuenta bancaria (1), Banco (2), Descripción BCP Cuenta corriente (3), Número y Moneda (4), CCI y Saldo inicial (5), ¿Para qué se usa? con Recibe cobros y Permite pagos (6), Visualizar en el pdf al generar comprobantes (7), Sucursal (8) y Logotipo (9)">

1. **Tipo de cuenta:**

   | Tipo | Para qué | Ejemplo |
   |---|---|---|
   | **Cuenta bancaria** | Tus cuentas en el banco. | BCP Cuenta corriente |
   | **Billetera digital** | Yape, Plin y similares. | Yape Comercial Andina |
   | **Pasarela de pago** | Izipay, Niubiz, Mercado Pago: el dinero llega descontada la comisión. | Izipay |
   | **Tarjeta de la empresa** | La tarjeta con la que pagas gastos. No lleva saldo. | Tarjeta BBVA empresa |

2. **Banco:** Solo para cuentas bancarias; por ejemplo, **BANCO DE CREDITO DEL PERU**.
3. **Descripción:** El nombre que verás al cobrar; por ejemplo, `BCP Cuenta corriente`.
4. **Número** y **Moneda:** El número de la cuenta, del celular o de la tarjeta, y su moneda. Una cuenta en dólares es un destino aparte.
5. **CCI** y **Saldo inicial:** El CCI es opcional. En **Saldo inicial** escribe lo que tenía la cuenta el día que empiezas a usar el sistema; por ejemplo, `0`.
6. **¿Para qué se usa?:** **Recibe cobros** para que aparezca al cobrar y **Permite pagos** para que aparezca al pagar gastos y compras. Vienen marcadas según el tipo; cámbialas si lo necesitas.
7. **Visualizar en el pdf al generar comprobantes:** Para cuentas bancarias y billeteras digitales. Imprime la cuenta o el número de Yape o Plin en tus comprobantes para que tus clientes te paguen.
8. **Sucursal:** Aparece si tienes más de una sucursal. Déjala vacía para que la usen todas.
9. **Logotipo:** Al editar el destino, pulsa **Subir logotipo**; por ejemplo, el logo de Yape. Usa una imagen de hasta 1 MB.

Pulsa **Guardar**. El sistema confirma, por ejemplo, "Cuenta bancaria registrada con éxito".

---

## <i class="ti ti-cash-register"></i> 3. Úsalos al cobrar y pagar

- En el [punto de venta](/docs/app/ventas/punto-de-venta), al cobrar eliges el **Destino del cobro**; por ejemplo, **Yape Comercial Andina**.
- En los pagos de un comprobante eliges el **Destino**.
- En los gastos eliges el **Origen del dinero**; por ejemplo, **Tarjeta BBVA empresa**.

Para que cada método de pago vaya siempre al mismo destino, por ejemplo Yape a **Yape Comercial Andina**, configúralo en [Métodos de pago](/docs/app/configuracion/ingresos-y-egresos/metodos-de-pago).

---

## <i class="ti ti-building"></i> 4. Revisa tus bancos

En **Configuraciones Globales**, sección **General**, **Listado de bancos** tiene los bancos que eliges al registrar una cuenta bancaria. Vienen BANCO SCOTIABANK, BANCO DE CREDITO DEL PERU, BANCO DE COMERCIO, BANCO PICHINCHA, BBVA CONTINENTAL e INTERBANK.

Si tu banco no está, pulsa **Nuevo**, escribe su **Descripción** (por ejemplo, `BANCO DE LA NACION`) y pulsa **Guardar**. Un banco que ya usa alguna cuenta no se puede eliminar.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No puedo elegir un destino al cobrar.**
Revisa que tenga marcado **Recibe cobros** y que sea de tu sucursal o de **Todas**. Si no, el sistema dice que ese destino "no recibe cobros".

**No puedo eliminar un destino.**
Ya tiene cobros o pagos registrados. Edítalo y desmarca **Recibe cobros** y **Permite pagos** para dejar de usarlo.
