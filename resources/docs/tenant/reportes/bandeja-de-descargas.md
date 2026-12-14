---
title: Bandeja de descargas
description: "Qué es la Bandeja de descargas, qué reportes llegan ahí, cómo saber si tu archivo ya está listo y qué hacer si se queda en proceso."
sidebar_position: 12
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-inbox"></i> Bandeja de descargas

Los reportes grandes no se descargan al momento: el sistema los prepara en segundo plano y los deja en la **Bandeja de descargas**. Así puedes seguir trabajando mientras se genera un reporte de miles de filas, en lugar de esperar con la pantalla congelada o recibir un error por tiempo de espera.

## <i class="ti ti-file-search"></i> Qué reportes llegan a la bandeja

Cuando exportas uno de estos reportes, el sistema dice *"El reporte se está procesando; revísalo en la bandeja de descargas."* y no descarga nada todavía:

| Reporte | Cuándo va a la bandeja |
|---|---|
| **Descarga masiva - documentos** | Siempre |
| **Documentos** (ventas), al exportar | Siempre |
| **Inventario**, al pulsar **Exportar Excel** o **Exportar PDF** | Siempre |
| **Pagos** y **Movimientos** de Finanzas, al exportar | Siempre |
| **Productos** (reporte general de venta/productos), al exportar | Siempre |
| **Kardex** | Cuando tiene muchos movimientos |
| Consolidados de ítems de **ventas**, **pedidos** y **guías** | Cuando pasan de 500 filas |

Los reportes pequeños se descargan directo, sin pasar por la bandeja.

## <i class="ti ti-door-enter"></i> 1. Abre la bandeja

Tienes dos caminos:

- Haz clic en **Reportes** en el menú lateral y luego en **Bandeja descarga de reportes**, en la tarjeta **General**.
- Arriba, junto a las notificaciones, aparece el ícono de descarga con un número cuando hay reportes listos generados hoy. Haz clic en él.

## <i class="ti ti-list-check"></i> 2. Revisa el estado de tu reporte

<img class="only-light" src="img/bandeja-descargas.png" alt="Bandeja de descargas con Ejecutar reportes pendientes (1), el Estado del reporte (2) y Descargar archivo (3)">
<img class="only-dark" src="img/bandeja-descargas-dark.png" alt="Bandeja de descargas con Ejecutar reportes pendientes (1), el Estado del reporte (2) y Descargar archivo (3)">

Cada fila es un reporte que pediste. El más reciente sale primero:

- **Formato:** pdf, xlsx (Excel) o zip. Los reportes muy grandes se entregan en un zip con varios archivos.
- **Fecha generación:** cuándo lo pediste. **Fecha proceso completado:** cuándo terminó.
- **Estado:**
  - **En proceso** (amarillo): el sistema lo está preparando.
  - **Listo** (verde): ya puedes descargarlo.
  - **Error** (rojo): no se pudo generar.
- **Usuario** y **Tipo:** quién lo pidió y qué reporte es.

:::note Nota
En versiones anteriores el estado se muestra en inglés: **IN_PROCESS** (en proceso), **FINISHED** (listo) y **ERROR** o **FAILED** (error).
:::

La bandeja no se actualiza sola: recarga la página para ver si tu reporte ya terminó.

## <i class="ti ti-download"></i> 3. Descarga el archivo

Cuando el estado dice **Listo**, haz clic en **Descargar archivo**. El archivo se abre en una pestaña nueva o se guarda en tu carpeta de descargas, según tu navegador.

Puedes volver a descargar el mismo reporte las veces que quieras; no hace falta generarlo de nuevo.

## <i class="ti ti-player-play"></i> Si un reporte se queda en proceso

Normalmente el servidor procesa los reportes solo, sin que hagas nada. Si ves que uno lleva mucho tiempo **En proceso**, pulsa **Ejecutar reportes pendientes**, arriba a la derecha.

El sistema procesa los reportes que estaban en cola y, al terminar, dice *"Proceso de reportes ejecutado correctamente. Consulte el estado de sus descargas."* La lista se recarga sola.

:::tip Consejo
Si hay muchos reportes en cola, el botón puede tardar. Espera a que termine antes de pulsarlo otra vez.
:::

## <i class="ti ti-users"></i> Quién ve qué

- El **administrador** ve los reportes de todos los usuarios de la empresa.
- Un **vendedor** solo ve y descarga los reportes que pidió él.

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Exporté un reporte y no se descargó nada.**
Es un reporte grande y se fue a la bandeja. Ábrela y espera a que el estado diga **Listo**.

**Mi reporte dice Error.**
Genera el reporte otra vez. Si vuelve a fallar, prueba con un periodo más corto o menos filtros; si sigue fallando, escribe a soporte.

**Pulso Descargar archivo y dice "El archivo no está disponible".**
El reporte todavía no termina, o el archivo ya no está en el servidor. Recarga la página y, si sigue igual, genera el reporte de nuevo.

**No veo el ícono de descarga arriba.**
Solo aparece cuando hay reportes listos generados hoy. Entra por **Reportes → Bandeja descarga de reportes**.

**No veo el reporte que pidió un compañero.**
Si tu usuario es vendedor, solo ves tus propios reportes. Pídeselo a él o a un administrador.

Para ver todos los reportes del sistema, revisa [La pantalla de reportes](/docs/app/reportes/pantalla-de-reportes).
