---
title: Métodos de pago
description: "Activa los métodos con los que cobras y pagas (efectivo, tarjeta, Yape, Plin, transferencia), elige a qué cuenta va cada uno, ordénalos y crea condiciones de crédito."
sidebar_position: 1
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-cash-banknote"></i> Métodos de pago

Los **métodos de pago** son las formas en que tus clientes te pagan y en que tú pagas: efectivo, tarjeta, Yape, transferencia. Aparecen al cobrar en el punto de venta, en los comprobantes, notas de venta y cotizaciones, y al registrar compras y gastos. Aquí también están las condiciones de crédito, como **A 30 días**.

:::info Antes de empezar
Registra tus cuentas bancarias y billeteras en [Destinos de cobro](/docs/app/configuracion/general/destinos-de-cobro): cada método que no es efectivo lleva el dinero a una de ellas.
:::

---

## <i class="ti ti-list-details"></i> 1. Revisa tus métodos

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Ingresos/Egresos**, elige **Métodos de pago**:

<img class="only-light" src="img/cfg-metodos.png" alt="Métodos de pago con Nuevo (1), el icono para arrastrar y ordenar (2), la Condición de pago (3), el Uso (4), la Cuenta a la que va el dinero (5), el interruptor de Estado (6) y Editar (7)">
<img class="only-dark" src="img/cfg-metodos-dark.png" alt="Métodos de pago con Nuevo (1), el icono para arrastrar y ordenar (2), la Condición de pago (3), el Uso (4), la Cuenta a la que va el dinero (5), el interruptor de Estado (6) y Editar (7)">

1. **Nuevo:** Crea un método (paso 2).
2. **⠿:** Arrastra la fila para cambiar el orden en que aparecen los métodos al cobrar. Pon arriba los que más usas.
3. **Condición de pago:** **Contado** o **Crédito**.
4. **Uso:** **Cobros y pagos**, **Solo cobros** o **Solo pagos**. Las condiciones de crédito dicen **Condición de pago**.
5. **Cuenta:** A dónde va el dinero: **Caja**, una cuenta concreta como **Yape Comercial Andina**, **Cualquier banco** o **Se elige al registrar**.
6. **Estado:** Activa o desactiva el método. Solo los activos aparecen al cobrar. Se guarda al momento.
7. **Editar:** Cambia el método (paso 2).

El sistema trae **Plin**, **Tunki**, **Sip**, **Bim**, **Ligo**, **Mercado Pago**, **Depósito en cuenta** y **Cheque** desactivados: enciende los que uses. Los métodos que vienen con el sistema, como **Efectivo** o **Transferencia**, se pueden editar y desactivar, pero no eliminar.

---

## <i class="ti ti-edit"></i> 2. Configura un método

Pulsa **Editar** en el método, o **Nuevo** para crear uno:

<img class="only-light" src="img/cfg-metodo.png" alt="Ventana Editar método de pago de Yape con Descripción (1), Tipo de pago Contado (2), ¿Para qué se usa? con Para cobrar (3), ¿Entra a la caja? No, llega a una cuenta (4), ¿A dónde va este cobro? Yape Comercial Andina (5) y Logotipo (6)">
<img class="only-dark" src="img/cfg-metodo-dark.png" alt="Ventana Editar método de pago de Yape con Descripción (1), Tipo de pago Contado (2), ¿Para qué se usa? con Para cobrar (3), ¿Entra a la caja? No, llega a una cuenta (4), ¿A dónde va este cobro? Yape Comercial Andina (5) y Logotipo (6)">

1. **Descripción:** El nombre que ves al cobrar; por ejemplo, `Yape`.
2. **Tipo de pago:** **Contado** para un pago que recibes al momento. **Crédito** para una condición de pago a plazo (paso 3).
3. **¿Para qué se usa?:** **Para cobrar** a tus clientes y **Para pagar** tus compras y gastos. Marca al menos uno.
4. **¿Entra a la caja?:** **Sí, es efectivo** si el dinero entra a tu caja. **No, llega a una cuenta** si llega a un banco o una billetera.
5. **¿A dónde va este cobro?:** La cuenta que recibe el dinero:
   - **Preguntar al cobrar:** Eliges la cuenta en cada cobro.
   - **Cualquier banco**, **Cualquier billetera**, **Cualquier pasarela** o **Cualquier tarjeta de la empresa:** Eliges en cada cobro, pero solo entre las cuentas de ese tipo.
   - **Una cuenta concreta:** Siempre va a la misma; por ejemplo, **Yape Comercial Andina**.
6. **Logotipo:** Al editar, pulsa **Subir logotipo** para ver el logo del método al cobrar.

Pulsa **Guardar**. El sistema confirma "Método de pago editado con éxito".

:::tip Consejo
Asigna una **cuenta concreta** a cada billetera: Yape a tu cuenta de Yape, Plin a la de Plin. Así el cajero no tiene que elegirla y cada cobro queda en su cuenta para el cuadre.
:::

---

## <i class="ti ti-calendar-time"></i> 3. Crea una condición de crédito

Para vender a plazo, pulsa **Nuevo**, escribe la **Descripción** (por ejemplo, `A 45 días`), elige **Tipo de pago** **Crédito** y escribe el **Número de dias** (`45`). Pulsa **Guardar**.

La condición aparece al emitir una venta al crédito y calcula la fecha de vencimiento. El sistema ya trae **A 7 días**, **A 15 días** y **A 30 días**. Las condiciones de crédito no se usan para registrar cobros: el cobro de una venta al crédito se registra después con un método de contado, en [Cuentas por cobrar](/docs/app/finanzas/cuentas-por-cobrar).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No puedo activar un método.**
Edítalo y marca **Para cobrar** o **Para pagar**: un método sin uso no se puede activar.

**Al cobrar dice que el método "no está marcado para cobros".**
Edita el método y marca **Para cobrar**.

**¿Qué es "Listado de métodos de pago" en la sección SUNAT?**
Es otra lista: el catálogo de medios de pago de SUNAT que se usa solo en las [detracciones](/docs/app/ventas/casos-especiales/detraccion). No cambia cómo cobras.
