---
title: Almacenamiento
description: "Revisa cuánto espacio usa cada cliente en el servidor y libera espacio borrando PDF que el sistema puede volver a generar, a mano o de forma programada."
sidebar_position: 9
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-database"></i> Almacenamiento

Cada comprobante, nota de venta o cotización que emiten tus clientes guarda un PDF en el servidor. Con el tiempo esos archivos ocupan mucho espacio. Aquí ves cuánto espacio queda, cuánto usa cada cliente y liberas espacio borrando PDF que el sistema puede volver a generar.

Para entrar, haz clic en **Almacenamiento** en el menú lateral.

<img class="only-light" src="img/almacenamiento-vista-general.png" alt="Pantalla Manejo de almacenamiento con las secciones Uso del disco, Almacenamiento por empresa y Programación de limpieza">
<img class="only-dark" src="img/almacenamiento-vista-general-dark.png" alt="Pantalla Manejo de almacenamiento con las secciones Uso del disco, Almacenamiento por empresa y Programación de limpieza">

---

## <i class="ti ti-chart-pie"></i> 1. Uso del disco

<img class="only-light" src="img/almacenamiento-uso-disco.png" alt="Tarjeta Uso del disco con Capacidad total (1), Ocupado (2), Disponible (3), Usado por empresas (4) y la barra de uso (5)">
<img class="only-dark" src="img/almacenamiento-uso-disco-dark.png" alt="Tarjeta Uso del disco con Capacidad total (1), Ocupado (2), Disponible (3), Usado por empresas (4) y la barra de uso (5)">

1. **Capacidad total:** Tamaño del disco del servidor.
2. **Ocupado:** Todo lo que está guardado en el disco, incluidos el sistema y las bases de datos.
3. **Disponible:** Espacio libre.
4. **Usado por empresas:** Lo que ocupan los archivos de todos tus clientes juntos.
5. **Barra de uso:** Qué porcentaje del disco está ocupado:
   - **Espacio suficiente:** menos del 75 %.
   - **Espacio limitado:** del 75 % al 89 %.
   - **Espacio crítico:** 90 % o más. Libera espacio pronto.

:::note Nota
Si en lugar de las cifras ves **"No se pudo leer el espacio del disco"**, el servidor no deja consultar ese dato. El resto de la pantalla funciona igual.
:::

### Si tu plan tiene un límite de almacenamiento

Si tu proveedor te asignó un límite de espacio, en lugar de **Uso del disco** verás la tarjeta **Límite de almacenamiento**, con el **Límite**, lo **Usado**, lo **Disponible** y cuándo se **Midió** por última vez. Su barra avisa con **Espacio limitado** desde el 75 % y **Cerca del límite** desde el 90 %.

:::danger Peligro
Si llegas al límite, **todas tus empresas quedan bloqueadas** y verás el aviso **"Límite superado, empresas bloqueadas"**. Para desbloquearlas, libera espacio [limpiando los archivos](#3-limpia-los-archivos-de-un-cliente) de tus clientes. Se desbloquean solas cuando el uso baja del límite.
:::

---

## <i class="ti ti-building"></i> 2. Almacenamiento por empresa

Muestra cuánto ocupa cada cliente, de mayor a menor.

<img class="only-light" src="img/almacenamiento-por-empresa.png" alt="Tabla Almacenamiento por empresa con las columnas Empresa, Dominio, Tamaño, Proporción y Acciones numeradas del 1 al 5">
<img class="only-dark" src="img/almacenamiento-por-empresa-dark.png" alt="Tabla Almacenamiento por empresa con las columnas Empresa, Dominio, Tamaño, Proporción y Acciones numeradas del 1 al 5">

1. **Empresa:** Nombre y RUC del cliente.
2. **Dominio:** Su dirección web; por ejemplo, `andina.pro9.test`.
3. **Tamaño:** Cuánto ocupan sus archivos; por ejemplo, 40.72 MB.
4. **Proporción:** Qué parte del espacio de todos tus clientes usa él.
5. **Acciones:** Pulsa los tres puntos y elige **Limpiar** (ver la sección siguiente).

---

## <i class="ti ti-eraser"></i> 3. Limpia los archivos de un cliente

En **Almacenamiento por empresa**, pulsa los tres puntos del cliente y elige **Limpiar**.

<img class="only-light" src="img/almacenamiento-limpiar.png" alt="Modal Limpiar almacenamiento de Comercial Andina con las carpetas a limpiar (1), los archivos y el peso de cada una (2), el Espacio a liberar (3) y el botón Limpiar (4)">
<img class="only-dark" src="img/almacenamiento-limpiar-dark.png" alt="Modal Limpiar almacenamiento de Comercial Andina con las carpetas a limpiar (1), los archivos y el peso de cada una (2), el Espacio a liberar (3) y el botón Limpiar (4)">

1. **Seleccione qué carpetas limpiar:** Marca los tipos de PDF que quieres borrar: **Comprobantes electrónicos**, **Notas de venta**, **Compras**, **Órdenes de compra**, **Cotizaciones** o **Ingresos de dinero**. Debajo de cada uno se explica qué contiene.
2. **Archivos y peso:** Cuántos archivos hay en cada carpeta y cuánto ocupan. Las carpetas vacías no se pueden marcar.
3. **Espacio a liberar:** Cuánto espacio recuperas con lo que marcaste; por ejemplo, 33.69 MB.
4. **Limpiar:** Borra los archivos. Al terminar verás cuántos se borraron; por ejemplo, **"Se eliminaron 135 archivo(s), 33.69 MB liberados"**.

Los PDF borrados no se pierden: el sistema los vuelve a generar cuando tu cliente descarga o reimprime el documento. Los XML y las constancias de SUNAT (CDR) nunca se borran desde aquí.

:::warning Advertencia
**Limpiar** borra los archivos en el momento, sin pedir otra confirmación. Revisa qué carpetas marcaste antes de pulsarlo.
:::

---

## <i class="ti ti-clock"></i> 4. Programa limpiezas automáticas

Para no tener que limpiar a mano, programa que el sistema borre los PDF de un cliente cada cierto tiempo.

<img class="only-light" src="img/almacenamiento-programaciones.png" alt="Tabla Programación de limpieza con tres programaciones de ejemplo y las columnas Empresa, Carpetas, Cuándo, Hora, Estado, Última corrida y Acciones numeradas del 1 al 7, y el botón Nueva programación">
<img class="only-dark" src="img/almacenamiento-programaciones-dark.png" alt="Tabla Programación de limpieza con tres programaciones de ejemplo y las columnas Empresa, Carpetas, Cuándo, Hora, Estado, Última corrida y Acciones numeradas del 1 al 7, y el botón Nueva programación">

1. **Empresa:** El cliente cuyos archivos se limpian.
2. **Carpetas:** Qué tipos de PDF se borran.
3. **Cuándo:** Cada cuánto; por ejemplo, **Todos los días**, **Cada Domingo** o **Cada día 1 del mes**.
4. **Hora:** A qué hora, en hora de Perú.
5. **Estado:** **Activa** o **Inactiva** (pausada).
6. **Última corrida:** Cuándo se limpió por última vez; **Nunca** si todavía no ha corrido.
7. **Acciones:** Pulsa los tres puntos para **Editar** o **Eliminar** la programación. **Eliminar** solo borra la programación, no los archivos.

### Crea o edita una programación

Haz clic en **Nueva programación** o, en una programación, en los tres puntos y luego **Editar**.

<img class="only-light" src="img/almacenamiento-programacion-form.png" alt="Formulario de programación de limpieza de Comercial Andina con Empresa (1), Carpetas a limpiar (2), Frecuencia (3), Hora (4), Día del mes (5) y Programación activa (6)">
<img class="only-dark" src="img/almacenamiento-programacion-form-dark.png" alt="Formulario de programación de limpieza de Comercial Andina con Empresa (1), Carpetas a limpiar (2), Frecuencia (3), Hora (4), Día del mes (5) y Programación activa (6)">

1. **Empresa:** El cliente. Cada cliente puede tener una sola programación; al editar, no se puede cambiar.
2. **Carpetas a limpiar:** Los mismos tipos de PDF que en [Limpiar](#3-limpia-los-archivos-de-un-cliente). Puedes elegir varios.
3. **Frecuencia:** **Diario**, **Semanal** o **Mensual**.
4. **Hora:** Elige una hora en que tu cliente no esté trabajando; por ejemplo, `02:00`.
5. **Día de la semana** o **Día del mes:** Aparece según la frecuencia. El día del mes llega hasta 28, para que la limpieza corra todos los meses (febrero no tiene 29, 30 ni 31).
6. **Programación activa:** Desmárcala para pausar la programación sin borrarla.

Pulsa **Guardar** al terminar.

:::note Nota
La limpieza empieza hasta 15 minutos después de la hora elegida. Si el servidor estaba apagado a esa hora, corre ese mismo día, en cuanto vuelve a encenderse.
:::
