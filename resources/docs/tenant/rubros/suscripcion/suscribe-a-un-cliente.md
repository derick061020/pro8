---
title: Suscribe a un cliente
description: "Suscribe a un cliente a un plan, revisa sus fechas de prueba y de cobro, y sigue el estado de cada suscripción hasta finalizarla."
sidebar_position: 3
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-user-plus"></i> Suscribe a un cliente

Una suscripción une a un cliente con un plan. Desde que la guardas, el sistema prepara sus órdenes de cobro.

:::info Antes de empezar
- Crea el plan en [Planes de suscripción](/docs/app/rubros/suscripcion/planes).
- Registra al cliente en [Clientes](/docs/app/clientes/clientes): desde aquí no se pueden crear clientes. Con RUC se le emite factura; con DNI, boleta.
:::

---

## <i class="ti ti-plus"></i> 1. Registra la suscripción

Haz clic en **Suscripción** en el menú lateral, luego en **Suscripciones** y pulsa **Nuevo**:

<img class="only-light" src="img/sus-nueva.png" alt="Ventana Nueva suscripción con el Cliente María Fernanda Salazar Ríos (1), el plan Canasta familiar premium (2), el PERÍODO DE PRUEBA de 7 días (3), el PRIMER COBRO (4), el ÚLTIMO COBRO Ilimitado (5), los productos y el TOTAL DEL PLAN (6) y Guardar (7)">
<img class="only-dark" src="img/sus-nueva-dark.png" alt="Ventana Nueva suscripción con el Cliente María Fernanda Salazar Ríos (1), el plan Canasta familiar premium (2), el PERÍODO DE PRUEBA de 7 días (3), el PRIMER COBRO (4), el ÚLTIMO COBRO Ilimitado (5), los productos y el TOTAL DEL PLAN (6) y Guardar (7)">

1. **Cliente:** Escribe su nombre o su número de documento y elígelo.
2. **Seleccione el plan:** Cada opción muestra el nombre, la frecuencia, los cobros y los días de prueba; por ejemplo, `Canasta familiar premium - Mensual - Sin vencimiento - 7 días de prueba`.
3. **PERÍODO DE PRUEBA:** Aparece si el plan tiene días gratis. **Inicio de prueba** es hoy y **Nº días** viene del plan; puedes cambiarlos.
4. **PRIMER COBRO:** La fecha del primer cobro. Con prueba, se calcula sola al terminar los días gratis; sin prueba, elígela.
5. **ÚLTIMO COBRO:** La fecha del último cobro, o **Ilimitado** si el plan no vence.
6. **Productos** y **TOTAL DEL PLAN:** Lo que se cobrará en cada periodo.
7. **Guardar:** El sistema confirma "Suscripción registrada con éxito".

Al guardar se crea la primera orden de cobro, por ejemplo `SO-0003`, pendiente y con vencimiento en el primer cobro. La ves en [Pagos pendientes](/docs/app/rubros/suscripcion/cobra-las-ordenes).

---

## <i class="ti ti-list-details"></i> 2. Sigue tus suscripciones

En **Suscripciones** ves a todos tus suscriptores:

<img class="only-light" src="img/sus-suscripciones.png" alt="Suscripciones con Nuevo (1), Mostrar filtros (2), el Estado de cada suscripción, como Activa o En prueba (3), los Ciclos cobrados (4), el Últ. Vencimiento (5) y el menú de Acciones (6)">
<img class="only-dark" src="img/sus-suscripciones-dark.png" alt="Suscripciones con Nuevo (1), Mostrar filtros (2), el Estado de cada suscripción, como Activa o En prueba (3), los Ciclos cobrados (4), el Últ. Vencimiento (5) y el menú de Acciones (6)">

1. **Nuevo:** Registra otra suscripción.
2. **Mostrar filtros:** Busca por **Cliente o documento**, o filtra por **Estado**, **Tipo de plan** y **Vencimiento** (vence hoy, en los próximos 7 o 30 días, o ya vencidos).
3. **Estado:** **Activa**, **En prueba** o **Vencida**.
4. **Ciclos:** Órdenes creadas sobre el total de cobros; por ejemplo, `1/12`. En los planes sin vencimiento dice **Ilimitado**.
5. **Últ. Vencimiento:** La fecha del último cobro del plan.
6. **Acciones:** El menú **⋮** de cada suscripción, con **Suspender** y **Finalizar** (paso 3).

---

## <i class="ti ti-player-stop"></i> 3. Suspende o finaliza una suscripción

En el menú **⋮** de la suscripción:

:::note Nota
Hoy el botón **⋮** no muestra su ícono. Haz clic en el espacio en blanco de la columna **Acciones**, al final de la fila, y se abre el menú.
:::

- **Finalizar:** Deja de crear órdenes de cobro. Confirma con **Sí, finalizar**: no se puede deshacer.
- **Suspender:** Ofrece **Solo suspender** o **Finalizar**. Con **Solo suspender** el sistema **sigue creando** órdenes de cobro; si ya no quieres cobrarle, elige **Finalizar**.

Las órdenes que ya estaban pendientes no se cancelan solas: cámbialas a **Cancelado** en [Pagos pendientes](/docs/app/rubros/suscripcion/cobra-las-ordenes) para que no le lleguen recordatorios.

:::warning Advertencia
No uses **Editar** para cambiar una suscripción: al guardar, el sistema crea otra orden de cobro. Si el cliente cambia de plan, finaliza su suscripción y regístrale una nueva.
:::

---

## <i class="ti ti-help"></i> Preguntas frecuentes

**El cliente no aparece en la lista.**
Revisa que esté registrado como cliente y habilitado. La lista muestra los 20 primeros: escribe su nombre o su número de documento para buscarlo.

**¿Puedo registrar una suscripción que empezó hace meses?**
Sí, pero el sistema no crea las órdenes de los periodos que ya pasaron. Elige como primer cobro la fecha del próximo cobro real.
