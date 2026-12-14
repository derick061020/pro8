---
title: Información
description: "Revisa los límites de PHP de tu servidor y el uso de CPU y memoria RAM para detectar por qué el sistema va lento o falla."
sidebar_position: 12
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-info-circle"></i> Información

Aquí ves cómo está configurado tu servidor y cuánto se está usando. Te sirve cuando el sistema va lento, cuando falla al subir un archivo o generar un reporte grande, o cuando el equipo de soporte te pide estos datos.

Para entrar, haz clic en **Información** en el menú lateral. Esta pantalla solo muestra datos: no puedes cambiar nada desde aquí.

<img class="only-light" src="img/informacion-vista-general.png" alt="Pantalla Información con la tarjeta Datos de PHP a la izquierda y los gráficos de uso de CPU y RAM del servidor a la derecha">
<img class="only-dark" src="img/informacion-vista-general-dark.png" alt="Pantalla Información con la tarjeta Datos de PHP a la izquierda y los gráficos de uso de CPU y RAM del servidor a la derecha">

---

## <i class="ti ti-brand-php"></i> 1. Datos de PHP

PHP es el lenguaje con el que funciona el sistema. Estos valores son los límites que tiene en tu servidor.

<img class="only-light" src="img/informacion-php.png" alt="Tarjeta Datos de PHP con los indicadores de memoria, pcre.backtrack_limit, tiempos máximos, tamaños máximos de envío y subida, zona horaria y versión de Laravel">
<img class="only-dark" src="img/informacion-php-dark.png" alt="Tarjeta Datos de PHP con los indicadores de memoria, pcre.backtrack_limit, tiempos máximos, tamaños máximos de envío y subida, zona horaria y versión de Laravel">

| Indicador | Qué significa | Si está bajo… |
|---|---|---|
| **Memoria en bytes** y **Memoria en el archivo** | La memoria máxima que puede usar cada operación del sistema; por ejemplo, `512M` (512 MB). Son el mismo dato en dos formatos. | Fallan los reportes grandes, los PDF largos o las importaciones de Excel. |
| **pcre.backtrack_limit** | Un límite interno para procesar textos largos; por ejemplo, `1000000`. | Pueden fallar los PDF con muchas páginas. |
| **max_execution_time** | Los segundos que puede durar una operación antes de cortarse; por ejemplo, `30`. `0` significa sin límite. | Los procesos largos se cortan a la mitad. |
| **max_input_time** | Los segundos que el servidor espera para recibir los datos que envías. | Fallan los envíos con conexiones lentas. |
| **post_max_size** | El tamaño máximo de los datos que se envían de una vez; por ejemplo, `512M`. | No se pueden enviar formularios con archivos grandes. |
| **upload_max_filesize** | El tamaño máximo de un archivo que se sube; por ejemplo, un certificado digital, un logo o un Excel. | Aparece un error al subir archivos grandes. |
| **request_terminate_timeout** | Un tiempo máximo adicional del servidor. Si dice `false`, no está definido. | |
| **date_timezone** | La zona horaria del servidor; por ejemplo, `America/Lima`. | |
| **version_laravel** | La versión de Laravel, la base sobre la que está hecho el sistema. Te la puede pedir el equipo de soporte. | |

:::note Nota
Estos valores se cambian en la configuración del servidor, no desde el panel. Si necesitas subir alguno, pídeselo a quien administra tu servidor.
:::

---

## <i class="ti ti-chart-line"></i> 2. Uso del servidor

Dos gráficos muestran cómo se usó el servidor, minuto a minuto.

<img class="only-light" src="img/informacion-servidor.png" alt="Gráficos de uso del servidor con el porcentaje de CPU (1) y la memoria RAM usada en GB (2) minuto a minuto">
<img class="only-dark" src="img/informacion-servidor-dark.png" alt="Gráficos de uso del servidor con el porcentaje de CPU (1) y la memoria RAM usada en GB (2) minuto a minuto">

1. **CPU %:** Qué tan ocupado estuvo el procesador. Picos cortos son normales. Si pasa mucho tiempo cerca de 100 %, el sistema irá lento para todos tus clientes.
2. **RAM GB:** Cuánta memoria RAM se usó, en GB. Si siempre está cerca del total de memoria de tu servidor, puede que necesites más.

:::note Nota
Los gráficos solo tienen datos si en tu servidor está activa la tarea que registra el uso cada minuto. Si salen vacíos, pídele a quien administra tu servidor que la active.
:::

:::tip Consejo
Para ver cuánto espacio en disco usa cada cliente, entra a [Almacenamiento](/docs/admin/panel-admin/gestion-almacenamiento).
:::
