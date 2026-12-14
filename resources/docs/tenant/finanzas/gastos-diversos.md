---
title: Gastos diversos
description: "Registra los gastos de tu negocio que no son mercadería, como la luz, el agua, honorarios o movilidad, y paga desde tu caja o tu cuenta bancaria."
sidebar_position: 3
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-receipt-2"></i> Gastos diversos

Un **gasto diverso** es todo lo que pagas para que funcione tu negocio y que no es mercadería: la luz, el agua, internet, la planilla, un recibo por honorarios o un taxi.

A diferencia de una [compra](/docs/app/compras/registrar-una-compra), un gasto **no suma stock**: solo registra cuánto pagaste, a quién y de dónde salió el dinero.

---

## <i class="ti ti-file-plus"></i> 1. Registra el gasto

Haz clic en **Finanzas** en el menú lateral y, junto a **Gastos diversos**, pulsa **Crear**.

<img class="only-light" src="img/gasto-formulario.png" alt="Formulario de gasto diverso con Tipo comprobante (1), Número (2), Proveedor (3), Motivo (4), Agregar detalle (5), Método de gasto (6), Origen del dinero (7) y Generar (8)">
<img class="only-dark" src="img/gasto-formulario-dark.png" alt="Formulario de gasto diverso con Tipo comprobante (1), Número (2), Proveedor (3), Motivo (4), Agregar detalle (5), Método de gasto (6), Origen del dinero (7) y Generar (8)">

1. **Tipo comprobante:** **PLANILLA**, **RECIBO POR HONORARIO**, **SERVICIO PÚBLICO** u **OTROS**.
2. **Número:** El número del recibo; por ejemplo, `S001-462230`. Es obligatorio, salvo con **OTROS**. Al lado van la **Moneda** y la **Fec Emisión**.
3. **Proveedor:** A quién le pagaste; por ejemplo, `Electro Lima Servicios S.A.`. Es obligatorio. Si es nuevo, regístralo con el ícono de la persona con **+**.
4. **Motivo:** Para agrupar tus gastos; por ejemplo, **Varios**.
5. **Agregar detalle:** Escribe la **Descripción** y el **Total** de cada concepto; por ejemplo, `Consumo de luz de noviembre 2026` por `512.30`. Puedes agregar varios.
6. **Método de gasto:** Cómo pagaste: **Efectivo**, **Transferencia**, **Tarjeta de débito** u otro.
7. **Origen del dinero:** De dónde salió: tu caja o una cuenta bancaria; por ejemplo, el **BCP**. En **Referencia** puedes anotar el número de operación.
8. **Generar:** Registra el gasto.

Si pagaste en partes, pulsa **Agregar pago** y reparte el monto. Debajo verás cuánto llevas **Pagado** y cuánto queda **Por pagar**. Lo que no pagues aparece en [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar).

:::warning Advertencia
Para pagar en **Efectivo** necesitas tu [caja abierta](/docs/app/finanzas/caja-general#1-abre-la-caja), y en ella debe haber suficiente efectivo. Si no alcanza, verás un aviso como *"En la caja hay S/ 198.40 en efectivo y el pago es de S/ 485.60"*. Paga con otro medio, como una transferencia desde tu cuenta bancaria.
:::

---

## <i class="ti ti-list"></i> 2. Revisa tus gastos

Haz clic en **Finanzas** y luego en **Gastos diversos**.

<img class="only-light" src="img/gasto-lista.png" alt="Lista de gastos diversos con Nuevo (1), el número del gasto que abre su detalle (2), el botón Pagos (3) y los botones Imprimir (4), Editar (5), Ver detalle (6) y Anular (7); el gasto anulado se ve en rojo">
<img class="only-dark" src="img/gasto-lista-dark.png" alt="Lista de gastos diversos con Nuevo (1), el número del gasto que abre su detalle (2), el botón Pagos (3) y los botones Imprimir (4), Editar (5), Ver detalle (6) y Anular (7); el gasto anulado se ve en rojo">

1. **Nuevo:** Registra otro gasto.
2. **Número:** Haz clic para ver el detalle (ver abajo).
3. **Pagos:** Muestra los pagos del gasto y cuánto falta pagar.
4. **Imprimir:** Descarga el gasto en PDF.
5. **Editar:** Corrige el gasto.
6. **Ver detalle:** Abre el detalle; útil en los gastos sin número.
7. **Anular:** Anula el gasto. **El dinero vuelve** a la caja o cuenta de donde salió. Los gastos anulados se ven en rojo.

Con **Periodo** y **Buscar** filtras por mes o por fechas, y con **Exportar Excel** descargas la lista.

### El detalle del gasto

<img class="only-light" src="img/gasto-detalle.png" alt="Panel Detalle del gasto S001-458712 con el estado (1), las pestañas Detalles / Ítems, Proveedor, Información operativa y Totales y pagos (2), y los botones Imprimir, Editar gasto, Pagos y Eliminar gasto (3)">
<img class="only-dark" src="img/gasto-detalle-dark.png" alt="Panel Detalle del gasto S001-458712 con el estado (1), las pestañas Detalles / Ítems, Proveedor, Información operativa y Totales y pagos (2), y los botones Imprimir, Editar gasto, Pagos y Eliminar gasto (3)">

1. **Estado:** **Aceptado** o **Anulado**.
2. **Pestañas:** Los conceptos del gasto, el proveedor, quién lo registró y los totales con sus pagos.
3. **Botones:** **Imprimir**, **Editar gasto**, **Pagos** y **Eliminar gasto**. Aunque diga "Eliminar", **anula** el gasto igual que el botón de la lista.

:::note Nota
Si el gasto pertenece a una caja que ya cerraste, no se puede editar ni anular: verás *"No se puede editar un gasto que pertenece a una caja cerrada"*. Así el arqueo de esa caja no cambia.
:::

---

## <i class="ti ti-settings"></i> Personaliza los tipos y motivos

Haz clic en **Configuración y más**, luego en **Configuraciones Globales** y, en la sección **Ingresos/Egresos**:

- **Tipos de comprobantes INGRESOS Y GASTOS:** Agrega tipos de comprobante para tus gastos.
- **Motivos de ingresos / Gastos:** Agrega motivos, como `Alquiler` o `Publicidad`.
- **Métodos de pago:** Para que un método aparezca en **Método de gasto**, en **¿Para qué se usa?** debe tener marcado **Para pagar**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Cuándo uso un gasto y cuándo una compra?**
Si compras algo para vender o que entra a tu almacén, regístralo como [compra](/docs/app/compras/registrar-una-compra). Si es un servicio o algo que se consume en el negocio, como la luz o un taxi, es un gasto.

**Pulso Generar y no pasa nada.**
Revisa el aviso que aparece arriba por unos segundos. Lo más común: falta el **Número**, el **Proveedor** o el **Motivo**, o no hay efectivo suficiente en la caja.

**¿Dónde veo cuánto gasté en el mes?**
En [Movimientos](/docs/app/finanzas/movimientos-y-transacciones), con el tipo **GASTO**, o exportando la lista de gastos a Excel.
