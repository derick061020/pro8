---
title: Planes de matrícula y pensión
description: "Arma un plan para la matrícula y otro para las pensiones: cada plan dice qué servicio se cobra, cada cuánto y cuántos recibos genera."
sidebar_position: 4
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-calendar-dollar"></i> Planes de matrícula y pensión

Un plan dice qué se cobra, cada cuánto y cuántas veces. La **cantidad de periodos** es la cantidad de recibos que se generan al matricular. Por eso la matrícula y la pensión van en planes separados; por ejemplo:

| Plan | Periodo | Cantidad | Recibos que genera |
|---|---|---|---|
| **Matrícula 2027** | Anual | 1 | 1 recibo de S/ 350.00 |
| **Pensión 2027** | Mensual | 10 | 10 recibos de S/ 450.00, de marzo a diciembre |

:::info Antes de empezar
Registra la matrícula y la pensión como **servicios**, con su precio: mira [Registrar un producto](/docs/app/productos/registrar-un-producto). El plan solo te deja agregar servicios.
:::

---

## <i class="ti ti-list-details"></i> 1. Revisa tus planes

Haz clic en **Suscripción Escolar** en el menú lateral y luego en **Planes**:

<img class="only-light" src="img/esc-planes.png" alt="Planes escolares con Nuevo (1), el Periodo (2), la Cant. Veces o cantidad de recibos (3), los planes Matrícula 2027 y Pensión 2027 (4) y los botones Editar y Eliminar (5)">
<img class="only-dark" src="img/esc-planes-dark.png" alt="Planes escolares con Nuevo (1), el Periodo (2), la Cant. Veces o cantidad de recibos (3), los planes Matrícula 2027 y Pensión 2027 (4) y los botones Editar y Eliminar (5)">

1. **Nuevo:** Crea un plan (paso 2).
2. **Periodo:** Cada cuánto se genera un recibo.
3. **Cant. Veces:** Cuántos recibos genera el plan.
4. **Nombre** y **Descripción** del plan.
5. **Acciones:** **Editar**, y **Eliminar** si el plan todavía no tiene matrículas.

En esta lista también ves los planes del menú [Suscripción](/docs/app/rubros/suscripcion), como **Canasta mensual básica**: los dos menús comparten los planes.

---

## <i class="ti ti-settings"></i> 2. Crea el plan

Pulsa **Nuevo**. En la pestaña **Datos del plan**:

<img class="only-light" src="img/esc-plan.png" alt="Ventana Editar Plan de Pensión 2027, pestaña Datos del plan, con Nombre (1), Tipo de Periodos Mensual (2), Cantidad de Periodos 10 (3), Descripcion (4) y la pestaña Servicios en el plan (5)">
<img class="only-dark" src="img/esc-plan-dark.png" alt="Ventana Editar Plan de Pensión 2027, pestaña Datos del plan, con Nombre (1), Tipo de Periodos Mensual (2), Cantidad de Periodos 10 (3), Descripcion (4) y la pestaña Servicios en el plan (5)">

1. **Nombre:** Por ejemplo, `Pensión 2027`.
2. **Tipo de Periodos:** Usa **Mensual** para pensiones o **Anual** para la matrícula.
3. **Cantidad de Periodos:** Cuántos recibos se generan; por ejemplo, `10` pensiones.
4. **Descripcion:** Es obligatoria; por ejemplo, `Pensión mensual de marzo a diciembre 2027`.
5. **Servicios en el plan:** Pasa a la siguiente pestaña.

:::warning Advertencia
Usa solo **Mensual** o **Anual**. Si eliges otra frecuencia, como **Bimestral** o **Semanal**, los recibos igual salen uno por mes.
:::

---

## <i class="ti ti-package"></i> 3. Agrega el servicio

En la pestaña **Servicios en el plan**:

<img class="only-light" src="img/esc-plan-servicios.png" alt="Pestaña Servicios en el plan de Pensión 2027 con el servicio Pensión escolar 2027 (1), + Agregar Producto (2) y el TOTAL DEL PLAN de S/ 450.00 (3)">
<img class="only-dark" src="img/esc-plan-servicios-dark.png" alt="Pestaña Servicios en el plan de Pensión 2027 con el servicio Pensión escolar 2027 (1), + Agregar Producto (2) y el TOTAL DEL PLAN de S/ 450.00 (3)">

1. **Servicio:** Lo que se cobra en cada recibo, con su precio.
2. **+ Agregar Producto:** Busca el servicio, por ejemplo `Pensión escolar 2027`, y pulsa **Agregar**. Con **Cerrar** vuelves al plan.
3. **TOTAL DEL PLAN:** El monto de cada recibo.

Pulsa **Guardar**: la ventana se cierra y el plan aparece en la lista.

:::danger Peligro
Hoy el plan calcula el IGV aunque el servicio esté **exonerado**: una pensión exonerada de S/ 450.00 queda con S/ 68.64 de IGV, y así pasa a los recibos y a las boletas. Si tus servicios educativos están exonerados, revisa el **TOTAL DEL PLAN** y consulta con tu proveedor del sistema antes de matricular.
:::
