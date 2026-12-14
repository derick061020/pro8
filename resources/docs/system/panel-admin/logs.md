---
title: Logs
description: "Revisa el registro de errores y eventos del sistema para saber qué falló y cuándo, y envíaselo a soporte."
sidebar_position: 14
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-alert"></i> Logs

Un **log** es el registro donde el sistema anota lo que pasa: errores, avisos y tareas que terminaron bien. Cuando un cliente te dice que algo falló, aquí puedes ver qué error hubo y a qué hora, y pasarle esa información a soporte.

Para entrar, haz clic en **Logs** en el menú lateral. El visor se abre en una pestaña nueva y está en inglés.

---

## <i class="ti ti-list-search"></i> 1. Revisa los registros

<img class="only-light" src="img/logs-visor.png" alt="Visor de logs con la lista de archivos por día (1), el buscador Search (2), la tabla con las columnas Level (3), Date (4) y Content (5) y los enlaces Download file, Clean file, Delete file y Delete all files (6)">
<img class="only-dark" src="img/logs-visor-dark.png" alt="Visor de logs con la lista de archivos por día (1), el buscador Search (2), la tabla con las columnas Level (3), Date (4) y Content (5) y los enlaces Download file, Clean file, Delete file y Delete all files (6)">

1. **Archivos:** Hay un archivo por día; por ejemplo, `laravel-2026-10-29.log` tiene lo que pasó el 29 de octubre. Haz clic en uno para verlo.
2. **Search:** Busca dentro del archivo; por ejemplo, el número de un comprobante (`F001-245`), un RUC o una palabra como `SUNAT`.
3. **Level:** Qué tan grave es:
   - **error** (rojo): algo falló.
   - **warning** (amarillo): un aviso; todavía no es un fallo, pero conviene revisarlo.
   - **info** (azul): una tarea que se hizo con normalidad.
4. **Date:** La fecha y la hora en que pasó.
5. **Content:** El mensaje. Si la fila tiene una lupa a la derecha, haz clic en ella para ver el detalle técnico completo.
6. **Acciones del archivo:**
   - **Download file:** Descarga el archivo para enviárselo a soporte.
   - **Clean file:** Vacía el archivo, pero lo deja en la lista.
   - **Delete file:** Borra el archivo.
   - **Delete all files:** Borra todos los archivos de logs.

Con **Show … entries** eliges cuántas filas ves por página. Puedes ordenar la tabla con un clic en el título de cada columna.

:::tip Consejo
Cuando un cliente reporte un problema, pregúntale la hora aproximada. Abre el archivo de ese día y busca **error** cerca de esa hora: así encuentras rápido el mensaje que necesitas.
:::

---

## <i class="ti ti-send"></i> 2. Envíaselo a soporte

1. Abre el archivo del día del problema.
2. Pulsa **Download file**.
3. Envía el archivo a soporte junto con la hora del problema y qué estaba haciendo tu cliente.

:::warning Advertencia
Los logs pueden tener datos de tus clientes, como RUC, correos o números de comprobantes. Envíalos solo a soporte y no los publiques ni los compartas en grupos.
:::

:::danger Peligro
**Clean file**, **Delete file** y **Delete all files** no se pueden deshacer. Si borras los logs, soporte ya no podrá ver qué pasó antes. Descarga el archivo antes de borrarlo.
:::
