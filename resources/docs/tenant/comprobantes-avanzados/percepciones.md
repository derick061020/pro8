---
title: Percepciones
description: "Si SUNAT te designó agente de percepción, emite el comprobante de percepción por lo que le cobras a tu cliente además de su factura: la percepción se calcula sola y se envía a SUNAT al generarla."
sidebar_position: 2
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-receipt-2"></i> Percepciones

Si SUNAT te designó **agente de percepción**, cuando le vendes a tu cliente le cobras un porcentaje adicional al total de su factura y se lo entregas a SUNAT. El **comprobante de percepción** es la constancia de ese cobro.

:::info Antes de empezar
- Tu sucursal necesita una serie de **COMPROBANTE DE PERCEPCIÓN ELECTRÓNICA**, como `PP01`. Revísala con el botón **Series** de tu sucursal: mira [Revisa tus sucursales y series](/docs/app/empieza-aqui/primeros-pasos#3-revisa-tus-sucursales-y-series).
- El cliente debe estar registrado: mira [Clientes](/docs/app/clientes/clientes).
:::

---

## <i class="ti ti-file-plus"></i> 1. Llena los datos de la percepción

Haz clic en **Comprobantes avanzados** en el menú lateral, luego en **Percepciones**, y pulsa **Nuevo**:

<img class="only-light" src="img/percepcion-nueva.png" alt="Nueva percepción con Sucursal, Serie y Fecha de emisión (1), Tipo de percepción (2), Cliente (3), Observaciones (4), Agregar Documento (5), el documento agregado (6) y Generar (7)">
<img class="only-dark" src="img/percepcion-nueva-dark.png" alt="Nueva percepción con Sucursal, Serie y Fecha de emisión (1), Tipo de percepción (2), Cliente (3), Observaciones (4), Agregar Documento (5), el documento agregado (6) y Generar (7)">

1. **Sucursal**, **Serie** y **Fecha de emisión:** Ya vienen elegidas, con la fecha de hoy.
2. **Tipo de percepción:**

| Tipo | Tasa |
|---|---|
| **Percepción Venta Interna** | 2 % |
| **Percepción a la adquisición de combustible** | 1 % |
| **Percepción realizada al agente de percepción con tasa especial** | 0.5 % |

3. **Cliente:** A quién le cobras; por ejemplo, **Distribuidora El Progreso S.A.C.** Si no está registrado, créalo con **[+ Nuevo]**.
4. **Observaciones:** Por ejemplo, `Percepción de la factura FF01-236`. Es obligatoria aunque no lleve asterisco.
5. **Agregar Documento:** Abre la ventana para agregar la factura de tu cliente.
6. **Documento agregado:** Cada factura que agregas aparece en la tabla, con su **T. Percepción**.
7. **Generar:** Aparece cuando hay al menos un documento.

---

## <i class="ti ti-file-invoice"></i> 2. Agrega la factura de tu cliente

La ventana **Agregar documento** es igual a la de [retenciones](/docs/app/comprobantes-avanzados/retenciones#2-agrega-la-factura-que-pagas):

1. **Tipo de comprobante**, **Serie** y **Número:** Los de tu factura; por ejemplo, **FACTURA ELECTRÓNICA** `FF01`-`236`.
2. **Total comprobante:** Por ejemplo, `1250`. **Total percepción** se calcula solo: S/ 1,250 × 2 % = **S/ 25.00**.
3. **Total a pagar** y **Total pagado:** Escribe los dos: lo que te paga el cliente con la percepción incluida; por ejemplo, `1275`.
4. **Agregar Pago:** Agrega el cobro. Su total empieza con lo que escribiste en **Total pagado**.
5. **Agregar:** Suma la factura a la percepción.

Al final, pulsa **Generar**. El sistema envía la percepción a SUNAT en ese momento, te muestra "Se generó la percepción PP01-1" y vuelve a la lista.

:::note Nota
La percepción siempre se emite en soles, aunque elijas otra **Moneda** en el formulario.
:::

---

## <i class="ti ti-list-details"></i> 3. Revisa tus percepciones

Haz clic en **Percepciones**. La lista muestra la **Fecha Emisión**, el **Receptor**, el **Número**, el **Régimen de percepción** y el **Total** de cada una, con sus descargas **XML**, **PDF** y **CDR**. Con **Mostrar filtros** buscas una percepción por su **Número**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Dice "Los totales deben ser mayores a cero".**
Escribe el **Total a pagar** y el **Total pagado**: no se llenan solos.

**Dice "Debe agregar al menos un pago".**
Pulsa **Agregar Pago** antes de **Agregar**.

**¿Qué tipo de percepción uso?**
El que te corresponde según tu designación y el producto. Si no sabes cuál, consúltalo con tu contador.
