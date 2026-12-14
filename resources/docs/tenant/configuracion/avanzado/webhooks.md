---
title: Webhooks
description: "Avisa a otro sistema, como tu ERP o tu tienda, cada vez que emites un comprobante, SUNAT lo acepta o lo anulas, y revisa las entregas."
sidebar_position: 6
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-webhook"></i> Webhooks

Un **webhook** avisa a otro sistema (tu ERP, tu tienda en línea, tu contabilidad) cada vez que pasa algo en el facturador; por ejemplo, cuando emites una factura. El sistema envía los datos del comprobante a la dirección que indiques. Lo configura quien administra ese otro sistema.

---

## <i class="ti ti-list-details"></i> 1. Revisa tus webhooks

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Avanzado**, elige **Webhooks**:

<img class="only-light" src="img/cfg-webhooks.png" alt="Webhooks con Nuevo (1), las pestañas Suscripciones y Entregas (2), el webhook ERP contable con su URL de destino (3), sus Eventos (4), su Estado Activo (5), los Fallos consecutivos (6) y los botones para pausar, editar y eliminar (7)">
<img class="only-dark" src="img/cfg-webhooks-dark.png" alt="Webhooks con Nuevo (1), las pestañas Suscripciones y Entregas (2), el webhook ERP contable con su URL de destino (3), sus Eventos (4), su Estado Activo (5), los Fallos consecutivos (6) y los botones para pausar, editar y eliminar (7)">

1. **Nuevo:** Crea un webhook (paso 2).
2. **Suscripciones** y **Entregas:** Tus webhooks y el historial de avisos enviados (paso 3).
3. **URL de destino:** A dónde se envía el aviso.
4. **Eventos:** Qué avisa; por ejemplo, **Documento de venta emitido**.
5. **Estado:** **Activo** o pausado.
6. **Fallos consecutivos:** Cuántos avisos seguidos no llegaron.
7. **Pausar**, **Editar** y **Eliminar.** Al eliminar un webhook se borra también su historial de entregas.

---

## <i class="ti ti-plus"></i> 2. Crea un webhook

Pulsa **Nuevo**:

1. **Nombre:** Por ejemplo, `ERP contable`.
2. **URL de destino:** La dirección que te da el otro sistema; por ejemplo, `https://erp.comercialandina.example/webhooks/facturador`. Usa una dirección **https**.
3. **Eventos a escuchar:** Marca al menos uno:

   | Evento | Cuándo avisa |
   |---|---|
   | **Documento de venta emitido** | Al emitir una factura, boleta o nota. |
   | **Documento aceptado por SUNAT (CDR)** | Cuando SUNAT lo acepta. |
   | **Documento observado por SUNAT** | Cuando SUNAT lo acepta con observaciones. |
   | **Documento rechazado por SUNAT** | Cuando SUNAT lo rechaza. |
   | **Documento anulado (baja aceptada)** | Cuando SUNAT acepta su anulación. |
   | **Compra registrada** | Al registrar una compra. |

4. Pulsa **Guardar**. El sistema muestra el **Secreto del webhook**: pulsa **Copiar** y entrégaselo a quien administra el otro sistema, para que compruebe que los avisos vienen de ti. Se muestra una sola vez.

---

## <i class="ti ti-send"></i> 3. Revisa las entregas

En la pestaña **Entregas** ves cada aviso con su **Fecha**, **Evento**, **Estado** (**Exitoso**, **Pendiente** o **Fallido**), **Intentos** y **Código HTTP**. Con **Ver detalle** ves los datos enviados y el error, y con **Reenviar** lo envías otra vez.

Si el otro sistema no responde, el sistema reintenta el aviso hasta 6 veces: al momento, al minuto, a los 10 minutos, a la hora, a las 6 horas y a las 24 horas. Si un webhook acumula 10 avisos fallidos seguidos, se pausa solo: revisa el otro sistema y vuelve a activarlo.

:::note Nota
Los datos que se envían y cómo validar el secreto están en la [documentación para desarrolladores](/docs/api).
:::
