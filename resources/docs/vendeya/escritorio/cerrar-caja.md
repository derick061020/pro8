---
title: Cierra caja y envía a la nube
sidebar_label: 6. Cierra caja
sidebar_position: 6
description: "Cómo terminar el turno en Vendeya Escritorio: revisar lo pendiente, anular una venta, cerrar caja y enviar a la nube, imprimir el reporte de cierre, terminar turno y revisar el envío en el facturador."
updated: 2026-11-13
---

# Cierra caja y envía a la nube

Hasta que cierras caja, tus ventas solo están en la computadora. Al **Cerrar caja y enviar a la nube**, llegan al facturador, que registra y firma cada comprobante.

:::info Antes de empezar
Necesitas internet. Si no hay conexión, sigue vendiendo y envía cuando vuelva: nada se pierde.
:::

## 1. Mira lo pendiente

La insignia de arriba te dice cuántas ventas faltan enviar.

<img src="img/17-insignia-por-enviar.png" alt="Barra superior de Vendeya con la insignia Caja 1 y el texto 1 por enviar en naranja">

| Color | Significa |
|---|---|
| Gris | No hay nada pendiente. |
| Naranja | Hay ventas por enviar. |
| Rojo | Hay comprobantes por vencer o facturas con más de 24 h sin enviar: envía hoy. |

## 2. Abre el cierre

Abre el menú del **engranaje** y pulsa **Cerrar caja y enviar a la nube**.

<img src="img/18-cerrar-caja-pendientes.png" alt="Ventana Cerrar caja y enviar a la nube con 2 por enviar, 0 enviados hoy y 0 con error, y la tabla de pendientes con la venta BB05-1 y la apertura de caja, ambas Por enviar, y los botones Cerrar y Cerrar caja y enviar a la nube">

- Arriba: **Por enviar**, **Enviados hoy** y **Con error**.
- Abajo: lo pendiente de la sesión, con su **Evento**, **Fecha**, **Total** y **Estado**. Un vendedor ve lo suyo; un administrador ve toda la máquina.

### Anular una venta

Si te equivocaste en una venta que aún no enviaste, pulsa **Anular** en su fila.

<img src="img/19-anular-venta.png" alt="Ventana Anular venta con el texto Se registrará la anulación de BB05-1 (S/ 96.40) y viajará en el próximo envío a la nube, el campo de motivo y los botones Cancelar y Anular venta">

1. Escribe el motivo si quieres (es opcional).
2. Pulsa **Anular venta**.

Verás *"Anulación de BB05-1 registrada"*. La anulación viaja en el próximo envío a la nube.

## 3. Envía

Pulsa **Cerrar caja y enviar a la nube**. Vendeya:

1. Cierra la caja de todos los usuarios que la tengan abierta en esta computadora.
2. Envía todo al facturador.
3. Marca cada operación como **Enviado** o **Con error**.
4. Prepara el **reporte de cierre** y guarda una copia de seguridad en la computadora.

<img src="img/20-cierre-enviado.png" alt="Resultado del envío con 0 por enviar, 3 enviados hoy y 0 con error, el texto Enviados: 3 · Con error: 0, el botón Imprimir reporte de cierre, el reporte de cierre de la Caja 1 y el botón Terminar turno">

El reporte muestra la **Máquina**, el **Usuario**, el **Saldo inicial de caja**, las **ventas del turno**, las anulaciones, el **arqueo por método de pago** y el **efectivo esperado en caja**. Pulsa **Imprimir reporte de cierre** para sacarlo por la impresora.

## 4. Termina el turno

Pulsa **Terminar turno**. La caja vuelve a **¿Quién atiende?** y el siguiente cajero entra con su PIN.

## 5. Revisa el envío en el facturador

El administrador ve cada operación en el facturador:

1. Abre **Configuración y más → Configuraciones Globales**.
2. En el bloque **Avanzado**, entra a **Vendeya Escritorio (Offline)**.

<img src="img/21-facturador-configuracion-avanzado.png" alt="Bloque Avanzado de la configuración del facturador con la opción Vendeya Escritorio (Offline) marcada como Nuevo">

3. Abre la pestaña **Bandeja de eventos**.

<img src="img/22-facturador-bandeja-eventos.png" alt="Pestaña Bandeja de eventos de Vendeya Escritorio con los contadores Pendientes de continuar, Con error y Aceptados, y las operaciones de la Caja 1: cierre de caja, venta BB05-1 y apertura de caja, todas Aceptado">

| Estado | Qué hacer |
|---|---|
| **Aceptado** | Nada: quedó registrado. |
| **Pendiente** | Espera a la tarea programada o pulsa **Reintentar**. |
| **Con error** | Lee el **Detalle**, corrige y pulsa **Reintentar**, o **Descartar** si no corresponde. |

:::warning Los errores se resuelven en el facturador
La caja no reintenta las operaciones con error. Quedan en la **Bandeja de eventos** hasta que el administrador las resuelva.
:::

## Plazos de SUNAT

El envío a SUNAT lo hace el facturador, como con tus demás comprobantes. Pero solo puede enviar lo que ya recibió: **cierra caja y envía todos los días**. Vendeya te avisa cuando hay algo por vencer:

- *"N factura(s) con más de 48 h sin enviar — el plazo SUNAT es de 72 h desde la emisión. Cierra caja y envía HOY."*
- *"N boleta(s) por vencer — deben informarse por resumen a más tardar el día 5. Cierra caja y envía HOY."*

---

## Sigue con

- [Menú del engranaje](/docs/vendeya/escritorio/menu-del-engranaje): impresora, descargar datos e historial.
