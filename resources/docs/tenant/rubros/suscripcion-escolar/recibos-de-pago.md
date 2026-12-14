---
title: Recibos de pago
description: "Cobra la matrícula y las pensiones: registra el pago de cada recibo, emite la boleta o factura a nombre del padre, imprímela o anula un recibo."
sidebar_position: 6
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-receipt"></i> Recibos de pago

Aquí cobras cada recibo de matrícula y pensión. Primero registras el pago y después emites la boleta o factura a nombre del padre.

:::info Antes de empezar
Abre tu caja: el pago entra a la caja abierta de quien lo registra. Mira [Caja](/docs/app/finanzas/caja-general).
:::

---

## <i class="ti ti-list-details"></i> 1. Busca el recibo

Haz clic en **Suscripción Escolar** en el menú lateral y luego en **Recibos de pago**. Ves todos los recibos, del más reciente al más antiguo. Para encontrar uno, pulsa **Mostrar filtros**, filtra por **Cliente** (el nombre o el documento del padre) o por **Fecha de emisión**, y pulsa la lupa:

<img class="only-light" src="img/esc-recibos.png" alt="Recibos de pago escolares filtrados por fecha de emisión, con el Cliente o padre y el Hijo (1), el Grado y la Sección (2), el Recibo de pago (3), los Comprobantes generados (4), el Estado pago (5), el botón Pagos (6) y las acciones Anular, Generar comprobante e Imprimir (7)">
<img class="only-dark" src="img/esc-recibos-dark.png" alt="Recibos de pago escolares filtrados por fecha de emisión, con el Cliente o padre y el Hijo (1), el Grado y la Sección (2), el Recibo de pago (3), los Comprobantes generados (4), el Estado pago (5), el botón Pagos (6) y las acciones Anular, Generar comprobante e Imprimir (7)">

1. **Cliente** e **Hijo:** El padre que paga y el alumno.
2. **Grado** y **Sección** del alumno.
3. **Recibo de pago:** Por ejemplo, `NV01-17`, con su **F. Vencimiento** y su **Total**.
4. **Comprobantes:** La boleta o factura emitida, por ejemplo `BB01-460`.
5. **Estado pago:** **Pendiente** o **Pagado**.
6. **Pagos:** Registra el pago (paso 2).
7. **Acciones:** **Anular**, **Generar comprobante** (paso 3) e **Imprimir**.

Al pie de la tabla ves el **Total recibo de pagos**, el **Total pagado** y el **Total por cobrar** en soles. Con **Mostrar columnas** agregas las columnas **Pagado** y **Por pagar**.

---

## <i class="ti ti-cash"></i> 2. Registra el pago

Pulsa **Pagos** en el recibo y luego **Nuevo**:

<img class="only-light" src="img/esc-pagos.png" alt="Ventana Pagos del comprobante NV01-7 con una fila nueva: Fecha de pago (1), Método de pago Efectivo (2), Destino (3), Monto 450 (4), el botón para guardar el pago (5) y los totales TOTAL PAGADO, TOTAL A PAGAR y PENDIENTE DE PAGO (6)">
<img class="only-dark" src="img/esc-pagos-dark.png" alt="Ventana Pagos del comprobante NV01-7 con una fila nueva: Fecha de pago (1), Método de pago Efectivo (2), Destino (3), Monto 450 (4), el botón para guardar el pago (5) y los totales TOTAL PAGADO, TOTAL A PAGAR y PENDIENTE DE PAGO (6)">

1. **Fecha de pago:** Viene con hoy.
2. **Método de pago:** **Efectivo**, **Yape**, **Transferencia** o una tarjeta.
3. **Destino:** Dónde entra el dinero; por ejemplo, tu caja.
4. **Monto:** Lo que pagó; por ejemplo, `450`. Puede pagar en partes.
5. **✓:** Guarda el pago. El sistema confirma "Pago registrado con éxito".
6. **Totales:** **TOTAL PAGADO**, **TOTAL A PAGAR** y **PENDIENTE DE PAGO**.

Cuando el recibo queda pagado por completo, su **Estado pago** cambia a **Pagado**.

---

## <i class="ti ti-file-invoice"></i> 3. Emite la boleta o factura

Con el recibo pagado, pulsa **Generar comprobante** en sus acciones:

<img class="only-light" src="img/esc-generar.png" alt="Ventana Recibo de pago registrada NV01-17 para generar el comprobante, con Tipo comprobante BOLETA DE VENTA ELECTRÓNICA (1), Serie BB01 (2), Condición de pago (3), el Método de pago, el Destino y el Monto (4) y Generar (5)">
<img class="only-dark" src="img/esc-generar-dark.png" alt="Ventana Recibo de pago registrada NV01-17 para generar el comprobante, con Tipo comprobante BOLETA DE VENTA ELECTRÓNICA (1), Serie BB01 (2), Condición de pago (3), el Método de pago, el Destino y el Monto (4) y Generar (5)">

1. **Tipo comprobante:** **BOLETA DE VENTA ELECTRÓNICA**. Si el padre tiene RUC, también puedes elegir **FACTURA ELECTRÓNICA**.
2. **Serie:** Por ejemplo, `BB01`.
3. **Condición de pago:** **Contado**.
4. **Pago:** Viene del pago que registraste. Elige el **Destino**, que viene vacío.
5. **Generar:** Emite el comprobante a nombre del padre y lo envía a SUNAT.

El comprobante aparece en la columna **Comprobantes** del recibo, en la pestaña **Ver Facturas** de la matrícula y en [Lista de boletas y facturas](/docs/app/ventas/lista-de-boletas-y-facturas).

---

## <i class="ti ti-ban"></i> 4. Anula o imprime un recibo

- **Anular:** Confirma con **Anular**: el recibo deja de ser deuda. Solo se puede anular si todavía no tiene boleta o factura; si ya la tiene, anula ese comprobante en [Anular un comprobante](/docs/app/ventas/corregir-o-anular/anular-un-comprobante).
- **Imprimir:** Elige el formato (**A4**, **A5** o ticket), descarga el PDF o envíalo por correo con **Enviar**.

---

## <i class="ti ti-help"></i> Preguntas frecuentes

**No encuentro el recibo de un alumno.**
El filtro **Cliente** busca por el padre, no por el hijo. Escribe el nombre o el documento del padre.

**¿Por qué veo pensiones de meses que todavía no llegan?**
Al matricular se generan todos los recibos del año, cada uno con su fecha. Cóbralos cuando lleguen.
