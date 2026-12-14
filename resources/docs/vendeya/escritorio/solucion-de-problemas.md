---
title: Solución de problemas en Vendeya Escritorio
sidebar_label: 10. Solución de problemas
sidebar_position: 10
description: "Los mensajes de Vendeya Escritorio y qué hacer con cada uno: series libres, PIN, sesión expirada, catálogo local, impresión, envío a la nube, Visual C++ y dónde se guardan los datos y las copias de seguridad."
updated: 2026-11-13
---

# Solución de problemas

## Mensajes de la app

| Mensaje | Qué hacer |
|---|---|
| *"No hay series dedicadas libres para este establecimiento…"* | Crea series dedicadas en el facturador, pulsa **← Volver al inicio de sesión** y luego **Continuar** (ver [Configura la máquina](/docs/vendeya/escritorio/configurar-la-maquina#si-no-hay-series-libres)). |
| *"Solo un administrador puede enrolar máquinas"* | Configura la máquina con una cuenta de administrador. |
| *"No hay usuarios con PIN en esta máquina…"* | Asigna el PIN y la sucursal en el facturador y pulsa **Actualizar desde la nube**. |
| *"Demasiados intentos — espera N s"* | Escribiste mal el PIN 5 veces. Espera 30 segundos. |
| *"PIN correcto, pero la sesión web de esta máquina expiró…"* | Un administrador pulsa **Ingresar como administrador** e inicia sesión una vez. |
| *"El ítem "…" no está en el catálogo local: descarga los datos de la nube"* | Engranaje → **Descargar datos de la nube**. |
| *"La máquina no tiene los datos de la empresa: descarga los datos de la nube"* | Engranaje → **Descargar datos de la nube**. |
| *"La serie … no pertenece a esta máquina"* | La serie se quitó de la caja. Descarga los datos de la nube; si sigue, revisa las series en el facturador. |
| *"Esta máquina fue desconectada por el administrador…"* | Ver [Si la máquina fue desconectada](/docs/vendeya/escritorio/cambiar-de-servidor#si-la-maquina-fue-desconectada). |
| *"El comprobante se registró, pero no se pudo imprimir"* | La venta quedó guardada. Revisa la impresora y pulsa **Volver a imprimir**. |
| *"No se pudo imprimir: el servicio de impresión no respondió a tiempo; revisa la impresora antes de reimprimir"* | Revisa si el ticket ya salió antes de reimprimir, para no duplicarlo. |
| *"No se pudo enviar el lote: …"* | Revisa el internet y vuelve a pulsar **Cerrar caja y enviar a la nube**. Lo vendido sigue guardado. |
| *"Lote enviado con N error(es)"* | Revisa la **Bandeja de eventos** del facturador (ver [Revisa el envío en el facturador](/docs/vendeya/escritorio/cerrar-caja#5-revisa-el-envio-en-el-facturador)). |
| *"Hay N comprobante(s) sin enviar: cierra caja y envíalos a la nube antes de cambiar de servidor"* | Cierra caja y envía; después cambia de servidor. |
| Un error que menciona `VCRUNTIME140.dll` | Instala el **Visual C++ Redistributable 2015-2022 (x64)** y reinicia la computadora (ver [Requisitos](/docs/vendeya/escritorio/requisitos#visual-c)). |

## El ticket no sale por la impresora correcta

1. Abre el engranaje → **Impresora de esta máquina**.
2. Elige la impresora en **Impresora de comprobantes**.
3. Pulsa **Página de prueba** y luego **Guardar**.

Si el aviso dice que **BuhoPrinter** no está corriendo, el ticket sale por la impresora predeterminada de Windows.

## Dónde guarda los datos

| Qué | Dónde |
|---|---|
| Programa | `%LOCALAPPDATA%\Programs\VendeYa` |
| Ventas, productos y configuración de la caja | `%APPDATA%\Vendeya\vendeya.db` |
| Copias de seguridad | `%APPDATA%\Vendeya\backups` |

- Después de cada **cierre enviado** se guarda una copia `vendeya-AAAAMMDD-HHMMSS.db`. Se conservan las **últimas 30**.
- Antes de **cambiar de servidor** se guarda `pre-reset-….db`.
- Las operaciones enviadas hace más de 45 días se borran solas al abrir la app.

:::danger No borres la carpeta Vendeya con ventas sin enviar
Si borras `%APPDATA%\Vendeya` o formateas la computadora antes de cerrar caja, pierdes lo que no se envió. Cierra caja y envía a la nube antes de desinstalar.
:::

---

## Volver al inicio

- [Manual de Vendeya Escritorio](/docs/vendeya/escritorio): todas las guías.
