---
title: Matrículas
description: "Matricula a cada alumno en su plan de matrícula y de pensión, con su grado y sección, y revisa los recibos de pago que se generan."
sidebar_position: 5
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-id-badge-2"></i> Matrículas

Al matricular a un alumno en un plan, el sistema genera de una vez todos sus recibos de pago. Si el alumno paga matrícula y pensión, regístrale dos matrículas: una con el plan de matrícula y otra con el de pensión.

:::info Antes de empezar
- Registra al padre y a sus hijos en [Padres e hijos](/docs/app/rubros/suscripcion-escolar/padres-e-hijos).
- Crea los planes en [Planes de matrícula y pensión](/docs/app/rubros/suscripcion-escolar/planes).
- Ten una serie de **nota de venta** en tu sucursal: sin ella, la matrícula se guarda sin recibos.
:::

---

## <i class="ti ti-plus"></i> 1. Matricula al alumno

Haz clic en **Suscripción Escolar** en el menú lateral, luego en **Matrículas** y pulsa **Nuevo**:

<img class="only-light" src="img/esc-matricula.png" alt="Ventana Nueva matrícula con el Padre (1), Seleccione el hijo (2), Seleccione el plan Pensión 2027 (3), Grado y Sección (4), Fecha de primer pago 01/03/2027 (5), Fecha de último pago (6), el servicio del plan (7) y Guardar (8)">
<img class="only-dark" src="img/esc-matricula-dark.png" alt="Ventana Nueva matrícula con el Padre (1), Seleccione el hijo (2), Seleccione el plan Pensión 2027 (3), Grado y Sección (4), Fecha de primer pago 01/03/2027 (5), Fecha de último pago (6), el servicio del plan (7) y Guardar (8)">

1. **Padre:** Escribe su nombre o su documento y elígelo.
2. **Seleccione el hijo:** Aparecen los hijos de ese padre; elige al alumno. Si buscas primero al hijo, el padre se completa solo.
3. **Seleccione el plan:** Por ejemplo, `Pensión 2027`.
4. **Grado** y **Sección:** Por ejemplo, `3ro` y `A`.
5. **Fecha de primer pago:** La fecha del primer recibo; por ejemplo, `01/03/2027`.
6. **Fecha de último pago:** Se calcula sola; por ejemplo, `01/12/2027` para 10 pensiones.
7. **Servicio del plan:** Lo que se cobra en cada recibo.
8. **Guardar:** La ventana se cierra y la matrícula aparece en la lista.

:::warning Advertencia
La **Fecha de primer pago** viene con el 1 de enero del año actual y vuelve a esa fecha cada vez que cambias de plan. Elige primero el plan y después corrige la fecha; si no, se generan recibos con fechas pasadas.
:::

Al guardar se generan los recibos: uno por cada periodo del plan, cada uno con la fecha que le toca. Para **Pensión 2027** son 10 recibos, del 1 de marzo al 1 de diciembre, todos **Pendiente**. Los cobras en [Recibos de pago](/docs/app/rubros/suscripcion-escolar/recibos-de-pago).

Si pulsas **Guardar** sin elegir un plan, el botón se queda cargando: cierra la ventana y vuelve a empezar.

---

## <i class="ti ti-list-details"></i> 2. Revisa las matrículas

En **Matrículas** ves cada alumno con su plan:

<img class="only-light" src="img/esc-matriculas.png" alt="Listado de matrículas con Nuevo (1), el Padre y el Hijo (2), el Plan (3), el Grado y la Sección (4), la Cant.Periodo/Ciclo (5) y el botón Ver (6)">
<img class="only-dark" src="img/esc-matriculas-dark.png" alt="Listado de matrículas con Nuevo (1), el Padre y el Hijo (2), el Plan (3), el Grado y la Sección (4), la Cant.Periodo/Ciclo (5) y el botón Ver (6)">

1. **Nuevo:** Registra otra matrícula.
2. **Padre** e **Hijo:** Con su documento.
3. **Plan:** Por ejemplo, `Matrícula 2027` o `Pensión 2027`.
4. **Grado** y **Sección:** Los que elegiste al matricular.
5. **Cant.Periodo/Ciclo:** Cuántos recibos tiene. **Total (cant \* total)** es lo que suman todos.
6. **Ver:** Abre la matrícula y sus recibos (paso 3).

Las matrículas no se pueden eliminar. Si te equivocaste, anula sus recibos en [Recibos de pago](/docs/app/rubros/suscripcion-escolar/recibos-de-pago).

---

## <i class="ti ti-eye"></i> 3. Revisa los recibos de una matrícula

Pulsa **Ver** y abre la pestaña **Ver Recibos de pago**:

<img class="only-light" src="img/esc-matricula-recibos.png" alt="Matrícula de Mateo Huamán Ríos en Pensión 2027 abierta con Ver, en la pestaña Ver Recibos de pago (1), con los recibos NV01 de marzo a diciembre (2), su Estado pago Pendiente (3) y Cancelar para cerrar sin guardar (4)">
<img class="only-dark" src="img/esc-matricula-recibos-dark.png" alt="Matrícula de Mateo Huamán Ríos en Pensión 2027 abierta con Ver, en la pestaña Ver Recibos de pago (1), con los recibos NV01 de marzo a diciembre (2), su Estado pago Pendiente (3) y Cancelar para cerrar sin guardar (4)">

1. **Ver Recibos de pago:** Los recibos de esta matrícula. Si alguno ya tiene boleta o factura, aparece también la pestaña **Ver Facturas**.
2. **Recibo de pago:** El número de cada recibo, por ejemplo `NV01-7`, con su **Fecha Emisión**, **F. Vencimiento** y **Total**.
3. **Estado pago:** **Pendiente** o **Pagado**. Con **Descarga** bajas el PDF.
4. **Cancelar:** Cierra la ventana.

:::danger Peligro
Cierra siempre con **Cancelar**. Si pulsas **Guardar** en una matrícula que ya existe, el sistema vuelve a generar todos sus recibos y el alumno queda con la deuda duplicada.
:::
