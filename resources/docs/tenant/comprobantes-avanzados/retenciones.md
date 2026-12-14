---
title: Retenciones
description: "Si SUNAT te designó agente de retención, emite el comprobante de retención cuando pagas una factura a tu proveedor: el 3 % se calcula solo y el comprobante se envía a SUNAT al generarlo."
sidebar_position: 1
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-receipt-tax"></i> Retenciones

Si SUNAT te designó **agente de retención**, cuando pagas una factura a tu proveedor le retienes una parte del pago y se la entregas a SUNAT. El **comprobante de retención** es la constancia que le das al proveedor.

:::info Antes de empezar
- Tu sucursal necesita una serie de **COMPROBANTE DE RETENCIÓN ELECTRÓNICA**, como `RR01`. Revísala con el botón **Series** de tu sucursal: mira [Revisa tus sucursales y series](/docs/app/empieza-aqui/primeros-pasos#3-revisa-tus-sucursales-y-series).
- El proveedor debe estar registrado con **RUC**: los proveedores con DNI no aparecen en la lista. Mira [Proveedores](/docs/app/compras/proveedores).
:::

---

## <i class="ti ti-file-plus"></i> 1. Llena los datos de la retención

Haz clic en **Comprobantes avanzados** en el menú lateral, luego en **Retenciones**, y pulsa **Nuevo**:

<img class="only-light" src="img/retencion-nueva.png" alt="Nueva retención con Sucursal, Serie y Fecha de emisión (1), Proveedor (2), Tipo de retención (3), Observaciones (4), Agregar Documento (5), el documento agregado (6), los totales (7) y Generar (8)">
<img class="only-dark" src="img/retencion-nueva-dark.png" alt="Nueva retención con Sucursal, Serie y Fecha de emisión (1), Proveedor (2), Tipo de retención (3), Observaciones (4), Agregar Documento (5), el documento agregado (6), los totales (7) y Generar (8)">

1. **Sucursal**, **Serie** y **Fecha de emisión:** La sucursal y la serie ya vienen elegidas. La fecha empieza en el día de ayer: solo puedes elegir ayer o un día anterior.
2. **Proveedor:** A quién le pagas; por ejemplo, **Molinera del Norte S.A.C.**
3. **Tipo de retención:** **Tasa 3%** o **Tasa 6%**. La tasa general es del 3 %.
4. **Observaciones:** Por ejemplo, `Retención por el pago de la factura F001-4587`. Es obligatoria aunque no lleve asterisco.
5. **Agregar Documento:** Abre la ventana para agregar la factura que pagas (paso 2).
6. **Documento agregado:** Cada factura que agregas aparece en la tabla. Quita una con el tacho.
7. **Totales:** **Total Retención** es lo que retienes; **Total** es lo que le pagas al proveedor.
8. **Generar:** Aparece cuando hay al menos un documento.

---

## <i class="ti ti-file-invoice"></i> 2. Agrega la factura que pagas

<img class="only-light" src="img/retencion-documento.png" alt="Ventana Agregar documento con Tipo de comprobante, Serie y Número (1), Total comprobante (2), Total retención (3), Total a pagar (4), Total pagado (5), Agregar Pago (6), el pago (7) y Agregar (8)">
<img class="only-dark" src="img/retencion-documento-dark.png" alt="Ventana Agregar documento con Tipo de comprobante, Serie y Número (1), Total comprobante (2), Total retención (3), Total a pagar (4), Total pagado (5), Agregar Pago (6), el pago (7) y Agregar (8)">

1. **Tipo de comprobante**, **Serie** y **Número:** Los de la factura del proveedor; por ejemplo, **FACTURA ELECTRÓNICA** `F001`-`4587`. Debajo eliges su **Fecha de emisión** y su **Moneda**.
2. **Total comprobante:** El total de la factura; por ejemplo, `1950`.
3. **Total retención:** Se calcula solo con la tasa que elegiste: S/ 1,950 × 3 % = **S/ 58.50**.
4. **Total a pagar:** Escríbelo tú: lo que le pagas al proveedor después de la retención; por ejemplo, `1891.50`. No se calcula solo.
5. **Total pagado:** Se calcula solo al agregar el pago: el pago menos la retención.
6. **Agregar Pago:** Agrega el pago de la factura. Solo puedes agregar uno.
7. **Pago:** Su **Fecha de Pago**, su **Moneda** y su **Total**, que empieza con el total de la factura.
8. **Agregar:** Suma la factura a la retención.

Al final, pulsa **Generar**. El sistema envía la retención a SUNAT en ese momento y te muestra el resultado; por ejemplo, **Retención: RR01-1** con "El Comprobante numero RR01-1 ha sido aceptado" y el botón **Descargar CDR**.

:::warning Advertencia
- Si el envío falla o SUNAT encuentra un error de formato, la retención **no se guarda**: el sistema te muestra el error y puedes corregir los datos.
- Si SUNAT la **rechaza**, sí se guarda, con estado **Rechazado** y el motivo en la ventana. Corrige los datos y emite una nueva.
:::

---

## <i class="ti ti-list-details"></i> 3. Revisa tus retenciones

<img class="only-light" src="img/retencion-lista.png" alt="Lista de retenciones con Nuevo (1), el Estado (2), T.Retención y Total (3) y las descargas XML, PDF y CDR (4)">
<img class="only-dark" src="img/retencion-lista-dark.png" alt="Lista de retenciones con Nuevo (1), el Estado (2), T.Retención y Total (3) y las descargas XML, PDF y CDR (4)">

1. **Nuevo:** Crea otra retención.
2. **Estado:** Por ejemplo, **Aceptado**.
3. **T.Retención** y **Total:** Lo retenido y lo pagado.
4. **XML**, **PDF** y **CDR:** Descargan la retención. **CDR** abre la ventana con la respuesta de SUNAT, desde donde la descargas.

Con **Mostrar filtros** buscas una retención por su **Número**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Dice "Los totales deben ser mayores a cero".**
Escribe el **Total a pagar**: es el único total que no se llena solo.

**Dice "La serie o número son incorrectos".**
Revisa la serie y el número de la factura del proveedor: la serie tiene hasta 4 caracteres, como `F001`.

**Dice "El campo observaciones es obligatorio".**
Escribe una observación; por ejemplo, la factura que pagas.

**No aparece mi proveedor.**
Solo aparecen los proveedores con RUC. Revisa su tipo de documento en [Proveedores](/docs/app/compras/proveedores).

**¿Qué tasa uso?**
La que te corresponde como agente de retención. Si no sabes cuál, consúltalo con tu contador.
