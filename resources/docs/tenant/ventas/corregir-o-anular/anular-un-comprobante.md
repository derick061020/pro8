---
title: Anular un comprobante
description: "Deja sin efecto una factura o boleta aceptada por SUNAT: pide la anulación desde la lista y complétala en Anulaciones."
sidebar_position: 2
last_update: 2026-11-03
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-x"></i> Anular un comprobante

**Anular** deja sin efecto una factura o boleta: es como si la venta no hubiera existido. Úsalo cuando la venta no se concretó o emitiste el comprobante por error.

Si solo te equivocaste en una parte, como un monto, un producto o una devolución, no anules: usa una [nota de crédito](/docs/app/ventas/corregir-o-anular/notas-de-credito-y-debito).

La anulación tiene **dos pasos**: la pides desde la lista de comprobantes y luego la completas en **Anulaciones**.

:::danger Peligro
Anular **no se puede deshacer**. El comprobante pierde su validez ante SUNAT y ya no podrás emitirle notas de crédito ni de débito.
:::

---

## <i class="ti ti-file-x"></i> 1. Pide la anulación

1. Haz clic en **Ventas** y luego en **Boleta/factura**.
2. Busca el comprobante, pulsa **…** en su fila y elige **Anular**.

Solo los comprobantes **Aceptado** tienen la opción **Anular**.

<img class="only-light" src="img/anular-dialogo.png" alt="Ventana de anulación de la factura FF01-223 con la Descripción del motivo de anulación (1), el aviso Recuerda completar la anulación en la sección de Anulaciones (2) y el botón Anular (3)">
<img class="only-dark" src="img/anular-dialogo-dark.png" alt="Ventana de anulación de la factura FF01-223 con la Descripción del motivo de anulación (1), el aviso Recuerda completar la anulación en la sección de Anulaciones (2) y el botón Anular (3)">

1. **Descripción del motivo de anulación:** Explica por qué la anulas; por ejemplo, `Se emitió por error: la venta no se concretó`.
2. **Aviso:** La anulación aún no termina: falta completarla en **Anulaciones** (paso 2).
3. **Anular:** Envía el pedido de anulación a SUNAT.

---

## <i class="ti ti-circle-check"></i> 2. Complétala en Anulaciones

Haz clic en **Comprobantes pendientes** en el menú lateral y luego en **Anulaciones**.

<img class="only-light" src="img/anulaciones-lista.png" alt="Listado de anulaciones con una comunicación de baja Enviado (1) y su botón Enviar Baja (2), y otra Aceptado con sus descargas XML y CDR (3)">
<img class="only-dark" src="img/anulaciones-lista-dark.png" alt="Listado de anulaciones con una comunicación de baja Enviado (1) y su botón Enviar Baja (2), y otra Aceptado con sus descargas XML y CDR (3)">

1. **Enviado:** SUNAT recibió el pedido y espera que lo completes. En **F.E.Comprobante** ves la fecha del comprobante que anulas.
2. **Enviar Baja:** Completa la anulación. Púlsalo unos minutos después de pedirla.
3. **Aceptado:** SUNAT aceptó la anulación. Ya puedes descargar su **XML** y su **CDR**.

Cuando la anulación queda **Aceptado**, el comprobante pasa a **Anulado** en [Lista de boletas y facturas](/docs/app/ventas/lista-de-boletas-y-facturas).

El **Identificador** empieza con **RA** si anulaste una factura y con **RC** si anulaste una boleta: las boletas se anulan con un resumen, igual que en el [resumen diario](/docs/app/comprobantes-pendientes/resumen-diario-de-boletas).

---

## <i class="ti ti-calendar-time"></i> Plazo para anular

SUNAT da un plazo para anular un comprobante desde su emisión. Tu sistema puede controlarlo: si el comprobante es más antiguo, verás un mensaje como *"El documento excede los 7 días válidos para ser anulado"*.

En ese caso ya no puedes anularlo: corrígelo con una [nota de crédito](/docs/app/ventas/corregir-o-anular/notas-de-credito-y-debito) con el motivo **Anulación de la operación**.

:::note Nota
El control de días se configura en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#plazos-de-envio-y-anulacion), con la opción **Restringir envío de comunicación de baja (RA)** y su cantidad de días.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No veo la opción Anular en el menú del comprobante.**
El comprobante no está **Aceptado**: puede estar **Registrado**, **Rechazado** o ya anulado.

**¿Anulo o hago una nota de crédito?**
Anula si la venta no existió y estás dentro del plazo. Si la venta sí existió pero cambió algo, o ya pasó el plazo, usa una nota de crédito.

**La anulación sigue en Enviado.**
Pulsa **Enviar Baja**. Si sigue igual, vuelve a intentarlo más tarde: a veces SUNAT demora en responder.
