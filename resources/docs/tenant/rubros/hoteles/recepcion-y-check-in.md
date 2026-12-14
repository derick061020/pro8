---
title: Recepción y check-in
description: "Mira el estado de todas tus habitaciones en Recepción, registra la entrada de un huésped con su tarifa, sus acompañantes y su pago, y libera las habitaciones después de la limpieza."
sidebar_position: 2
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-door-enter"></i> Recepción y check-in

**Recepción** es tu tablero: muestra cada habitación con su estado y te deja registrar la entrada (check-in) y la salida (check-out) de tus huéspedes.

:::info Antes de empezar
- Registra tus habitaciones con sus tarifas: mira [Configura tu hotel](/docs/app/rubros/hoteles/configura-tu-hotel).
- Para cobrar al entrar necesitas una serie de **nota de venta** y, si cobras en efectivo, una [caja abierta](/docs/app/finanzas/caja-general).
:::

---

## <i class="ti ti-layout-grid"></i> 1. Revisa tus habitaciones

Haz clic en **Hoteles** en el menú lateral y luego en **Recepción**:

<img class="only-light" src="img/hot-recepcion.png" alt="Vista general recepción con los filtros Ubicación, Buscar habitación y Estado (1), la habitación 101 Disponible (2), la 102 ocupada por María Fernanda Salazar Ríos con su salida y Modificar (3), Agregar productos y Check-out (4), la 103 en limpieza con Finalizar limpieza (5), la 203 En mantenimiento (6) y Exportar (7)">
<img class="only-dark" src="img/hot-recepcion-dark.png" alt="Vista general recepción con los filtros Ubicación, Buscar habitación y Estado (1), la habitación 101 Disponible (2), la 102 ocupada por María Fernanda Salazar Ríos con su salida y Modificar (3), Agregar productos y Check-out (4), la 103 en limpieza con Finalizar limpieza (5), la 203 En mantenimiento (6) y Exportar (7)">

1. **Ubicación**, **Buscar habitación** y **Estado:** Filtra las habitaciones.
2. **Disponible** (verde): Libre. Pulsa **Disponible** para registrar la entrada (paso 2).
3. **Ocupada** (rosada): Muestra el huésped, el día y la hora de salida. Con **Modificar** cambias las noches: mira [Consumos y cambios de estadía](/docs/app/rubros/hoteles/consumos-y-cambios-de-estadia).
4. **Agregar productos** (el ícono) y **Check-out:** Carga consumos a la habitación o registra la salida: mira [Check-out](/docs/app/rubros/hoteles/check-out).
5. **Limpieza** (celeste): El huésped ya salió. Cuando la habitación esté lista, pulsa **Finalizar limpieza** y confirma: vuelve a **Disponible**.
6. **Mantenimiento** (naranja): Fuera de servicio. Se habilita desde [Habitaciones](/docs/app/rubros/hoteles/configura-tu-hotel#4-ponle-precio-a-cada-habitacion).
7. **Exportar:** Descarga el **Reporte recepción** en Excel (paso 3).

---

## <i class="ti ti-login"></i> 2. Registra la entrada (check-in)

Pulsa **Disponible** en la habitación; por ejemplo, la **101**:

<img class="only-light" src="img/hot-checkin.png" alt="Check-in de la habitación 101 con la Tarifa Noche (1), el Cliente María Fernanda Salazar Ríos (2), Huéspedes Registrados (3), la Hora de entrada (4), la Fecha de salida (5), el Precio y las Cant. noches con el Total a pagar (6), el Estado de pago con su Serie, Método de pago y Destino (7) y Guardar y registrar Check-in (8)">
<img class="only-dark" src="img/hot-checkin-dark.png" alt="Check-in de la habitación 101 con la Tarifa Noche (1), el Cliente María Fernanda Salazar Ríos (2), Huéspedes Registrados (3), la Hora de entrada (4), la Fecha de salida (5), el Precio y las Cant. noches con el Total a pagar (6), el Estado de pago con su Serie, Método de pago y Destino (7) y Guardar y registrar Check-in (8)">

1. **Tarifa:** Por ejemplo, **Noche**. Se muestra el precio: "Tarifa de alojamiento: S/ 80.00 por noche".
2. **Cliente:** Escribe el nombre o el documento; por ejemplo, `45871236`. Con **[+ Nuevo]** registras un cliente nuevo.
3. **Huéspedes Registrados:** Las personas que se alojan. El cliente ya está; pulsa **[+ Agregar]** para sumar a sus acompañantes con su DNI y sus nombres, y luego **Guardar**.
4. **Fecha de entrada** y **Hora de entrada:** La fecha es la de hoy.
5. **Fecha de salida** y **Hora de salida:** La fecha se calcula con las noches.
6. **Precio** y **Cant. noches:** Por ejemplo, 2 noches a S/ 80.00. El **Total a pagar** se calcula solo. El precio es el de la tarifa: solo un administrador lo puede cambiar, o un vendedor si está activado **Los vendedores pueden cambiar el precio al vender** en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#permisos-de-los-vendedores).
7. **Estado de pago:**
   - **Pagado:** Cobras ahora. Elige la **Serie** de nota de venta, el **Método de pago** (por ejemplo, **Efectivo**) y el **Destino** (la caja o la cuenta).
   - **Falta pagar:** Cobras al salir, en el check-out.
8. Pulsa **Guardar y registrar Check-in**.

La habitación pasa a **OCUPADO**. Si elegiste **Pagado**, el sistema emite una **nota de venta** (por ejemplo, **NV01-5**) y abre su ventana para imprimirla o enviarla.

:::tip Consejo
Si tu huésped necesita boleta o factura, elige **Falta pagar**: en el check-out puedes emitir la boleta o factura por toda la estadía.
:::

---

## <i class="ti ti-file-spreadsheet"></i> 3. Descarga el reporte de recepción

Pulsa **Exportar** y luego **Reporte recepción**. Elige la **Fecha inicio** y la **Fecha término** de los check-in y pulsa **Descargar**. El Excel trae cada estadía con su cliente, sus comprobantes, el total, las fechas de entrada y salida, los días hospedados, la cantidad de personas, el tipo de habitación y los huéspedes.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Pulso Disponible y se abre la ventana de tarifas.**
La habitación no tiene precio. Agrégale una tarifa con su precio y vuelve a pulsar **Disponible**.


**Sale "Abre una caja antes de registrar este pago en efectivo".**
Abre tu caja en [Caja general](/docs/app/finanzas/caja-general) o elige **Falta pagar**.
