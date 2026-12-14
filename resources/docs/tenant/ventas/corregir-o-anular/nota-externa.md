---
title: Nota de crédito o débito de un comprobante de otro sistema
sidebar_label: Nota externa
description: "Emite una nota de crédito o de débito para una factura o boleta que emitiste en otro sistema: datos del comprobante, motivo, productos y envío a SUNAT."
sidebar_position: 3
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-import"></i> Nota de crédito o débito de un comprobante de otro sistema

La **Nota externa** sirve cuando necesitas corregir una factura o boleta que **no emitiste en este sistema**; por ejemplo, la emitiste con tu sistema anterior y el cliente ahora te devuelve la mercadería. Como el comprobante no está registrado aquí, escribes tú sus datos (tipo, serie, número y cliente) y el sistema emite la nota de crédito o de débito igual que siempre.

Si el comprobante **sí fue emitido en este sistema**, no uses la nota externa: usa la opción **Nota** del listado, como explica [Notas de crédito y débito](/docs/app/ventas/corregir-o-anular/notas-de-credito-y-debito).

:::warning Antes de empezar
El comprobante original debe haber sido **validado por el mismo canal que tu empresa usa hoy**: SUNAT u OSE. Si lo validó SUNAT y ahora envías por OSE, o lo validó otro OSE, la nota puede ser **rechazada**, porque cada OSE solo reconoce los comprobantes que él mismo validó.

Además, necesitas tener a la mano: el **tipo, la serie y el número** del comprobante original, y que tu **cliente** esté registrado (o registrarlo en el momento).
:::

---

## <i class="ti ti-door-enter"></i> 1. Abre la nota externa

1. Haz clic en **Ventas** y luego en **Boleta/factura**.
2. Pulsa **Nota externa**, junto al botón **Nuevo**.

<img class="only-light" src="img/nota-externa-boton.png" alt="Listado de comprobantes con el botón Nota externa (1) junto a Nuevo">
<img class="only-dark" src="img/nota-externa-boton-dark.png" alt="Listado de comprobantes con el botón Nota externa (1) junto a Nuevo">

1. **Nota externa:** Abre el formulario **Nueva Nota - Comprobante externo**.

:::note Nota
Esta opción no está disponible en una empresa en **modo Demostración**. Funciona cuando la empresa envía a SUNAT en **Producción**.
:::

---

## <i class="ti ti-file-search"></i> 2. Escribe los datos del comprobante original

En la sección **Comprobante a modificar (emitido en otro sistema)**:

<img class="only-light" src="img/nota-externa-original.png" alt="Sección Comprobante a modificar con el Tipo de comprobante (1), la Serie y correlativo (2), la Fecha de emisión (3), la Moneda (4), el Tipo de cambio (5) y el Cliente (6)">
<img class="only-dark" src="img/nota-externa-original-dark.png" alt="Sección Comprobante a modificar con el Tipo de comprobante (1), la Serie y correlativo (2), la Fecha de emisión (3), la Moneda (4), el Tipo de cambio (5) y el Cliente (6)">

1. **Tipo de comprobante:** **Factura electrónica** o **Boleta de venta electrónica**.
2. **Serie y correlativo:** La serie y el número del comprobante original; por ejemplo, `F001` y `456`.
3. **Fecha de emisión:** El día en que se emitió el comprobante original. No puede ser posterior a la fecha de la nota.
4. **Moneda:** La moneda del comprobante original. No se puede cambiar cuando ya agregaste productos a la nota.
5. **Tipo de cambio:** Se llena con el tipo de cambio de SUNAT de la fecha de emisión del comprobante original. Solo importa si la moneda no es soles.
6. **Cliente:** Escribe el nombre o el número de documento y elígelo de la lista. Si no existe, pulsa **[+ Nuevo cliente]** y regístralo; queda elegido solo.

### Cómo escribir la serie

- Una **factura** empieza con **F** y una **boleta** con **B**, seguida de 3 letras o números; por ejemplo, `F001` o `B001`.
- Si el comprobante fue de contingencia, su serie son **4 números**.
- El número tiene **hasta 8 cifras**, sin ceros a la izquierda obligatorios; por ejemplo, `456`.

:::info Si el comprobante ya existe en el sistema
Si escribes la serie y el número de un comprobante que sí fue emitido aquí, el sistema te avisa y no te deja continuar: *"El comprobante F001-456 fue emitido en este sistema: genere la nota desde el listado de comprobantes (opción Nota)"*.
:::

---

## <i class="ti ti-forms"></i> 3. Llena la nota

En la sección **Nota de crédito a emitir** (o **Nota de débito a emitir**, según el tipo que elijas):

<img class="only-light" src="img/nota-externa-nota.png" alt="Sección Nota de crédito a emitir con el Tipo de nota (1), la Serie (2), el Motivo (3), la Fecha (4), el Formato de PDF (5), la Descripción (6), Agregar Producto (7), la línea del producto (8) y Generar (9)">
<img class="only-dark" src="img/nota-externa-nota-dark.png" alt="Sección Nota de crédito a emitir con el Tipo de nota (1), la Serie (2), el Motivo (3), la Fecha (4), el Formato de PDF (5), la Descripción (6), Agregar Producto (7), la línea del producto (8) y Generar (9)">

1. **Tipo de nota:** **Nota de crédito** si el monto baja, **nota de débito** si sube.
2. **Serie de la nota:** Se elige sola; por ejemplo, `FC01` para notas de crédito de facturas. Las de boletas empiezan con **B**.
3. **Motivo:** El motivo de la nota (ver la tabla de abajo).
4. **Fecha de la nota:** La fecha en que emites la nota.
5. **Formato de PDF:** **Tamaño A4** o **Tamaño Ticket**.
6. **Descripción / sustento:** Explica qué pasó; por ejemplo, `El cliente devolvió 1 unidad`.
7. **Agregar Producto:** Agrega cada producto o concepto de la nota.
8. **Editar o quitar:** Con el lápiz cambias la línea; con el tacho la quitas.
9. **Generar:** Emite la nota y la envía a SUNAT.

También puedes escribir la **Orden Compra** del cliente, si la tiene. Marca **¿Es comprobante de contingencia?** solo si emites la nota en contingencia.

Revisa el **TOTAL A PAGAR**: es el monto de la nota, no el del comprobante original.

### Qué motivo elegir

| Tipo | Motivos |
|---|---|
| **Nota de crédito** | Anulación de la operación, Anulación por error en el RUC, Corrección por error en la descripción, Descuento global, Descuento por ítem, Devolución total, Devolución por ítem, Bonificación, Disminución en el valor, Otros conceptos, y los ajustes por IVAP y de exportación. |
| **Nota de débito** | Intereses por mora, Aumento en el valor, Otros conceptos, y los ajustes por IVAP y de exportación. |

El motivo **Ajustes – montos y/o fechas de pago** no aparece en la nota externa: necesita las cuotas del comprobante original, y ese comprobante no está en el sistema.

:::note Nota
Si eliges **Corrección por error en la descripción**, el sistema deja la nota con montos en cero y vacía la lista de productos. Agrega de nuevo los productos con la descripción corregida.
:::

---

## <i class="ti ti-pencil-plus"></i> 4. Agrega los productos

Pulsa **Agregar Producto**. Como el comprobante original no está en tu sistema, sus productos pueden no estar en tu lista de productos. Por eso la ventana se abre siempre con **Producto manual** marcado y bloqueado: escribes tú la descripción y el precio de cada línea.

<img class="only-light" src="img/nota-externa-producto.png" alt="Ventana Agregar Producto o Servicio de la nota externa, con la Descripción (1), la Cantidad (2), el Precio Unitario (3) y Agregar (4)">
<img class="only-dark" src="img/nota-externa-producto-dark.png" alt="Ventana Agregar Producto o Servicio de la nota externa, con la Descripción (1), la Cantidad (2), el Precio Unitario (3) y Agregar (4)">

1. **Descripción del Producto/Servicio:** Escribe el producto tal como estaba en el comprobante original; por ejemplo, `Canasta navideña armada`.
2. **Cantidad:** Cuántas unidades corriges.
3. **Precio Unitario:** El precio **con IGV** de cada unidad; por ejemplo, `85`.
4. **Agregar:** Suma la línea a la nota. Repite para cada producto.

La línea se emite como **Gravado - Operación Onerosa**. El sistema usa para esto un servicio llamado **Producto manual**, que se crea solo la primera vez; no tienes que registrarlo.

:::tip Consejo
Para una devolución parcial, escribe en la nota **solo lo que corriges**. Si el cliente devolvió 1 de 3 unidades, pon cantidad `1`.
:::

---

## <i class="ti ti-send"></i> 5. Genera y envía

Pulsa **Generar**. Si falta algún dato, el sistema te avisa antes de emitir:

| Mensaje | Qué corregir |
|---|---|
| *Ingrese la serie del comprobante afectado: 4 caracteres que empiecen con F (ej. F001)* | La serie no tiene el formato correcto. Revisa que la letra coincida con el tipo (F factura, B boleta). |
| *Ingrese el número del comprobante afectado* | Falta el correlativo, o no es un número válido. |
| *La fecha de emisión del comprobante afectado no puede ser posterior a la de la nota* | La fecha del comprobante original es mayor que la fecha de la nota. |
| *Seleccione el cliente del comprobante afectado* | Falta elegir el cliente. |

Al emitirse, ves la ventana **Comprobante Generado**, desde donde descargas el PDF o envías la nota al cliente por correo o WhatsApp.

- Las notas de **facturas** se envían a SUNAT al generarlas si tienes activo el **envío automático**.
- Las notas de **boletas** siguen la misma forma de envío que tus boletas: una por una o en el [resumen diario](/docs/app/comprobantes-pendientes/resumen-diario-de-boletas).

---

## <i class="ti ti-arrow-forward"></i> Qué pasa después

- La nota aparece en [Lista de boletas y facturas](/docs/app/ventas/lista-de-boletas-y-facturas) como cualquier otra nota de crédito o débito. Su XML informa el comprobante original (tipo, serie y número) como referencia.
- **No mueve tu inventario**: esa venta no salió de tu inventario, así que la nota tampoco devuelve ni descuenta stock ni lotes.
- El comprobante original sigue existiendo en el otro sistema; la nota lo corrige ante SUNAT.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Cuándo uso la nota externa y cuándo la opción Nota del listado?**
Usa la **Nota externa** si el comprobante lo emitiste en otro sistema. Si lo emitiste aquí, usa la opción **Nota** de su fila.

**La nota fue rechazada por SUNAT u OSE. ¿Qué reviso?**
Primero, que el comprobante original lo haya validado el mismo canal (SUNAT u OSE) que usa tu empresa ahora. Luego, que la serie, el número, el tipo de comprobante y el RUC del cliente coincidan con los del original.

**¿Puedo hacer una nota de crédito de una nota de venta?**
No. La nota externa solo es para **facturas** y **boletas**.

**¿Puedo elegir un producto de mi lista?**
No: en la nota externa cada línea es un **Producto manual**, porque el producto del comprobante original puede no existir en tu lista.

**No me deja cambiar la moneda.**
La moneda se bloquea cuando la nota ya tiene productos. Quita los productos, cambia la moneda y vuelve a agregarlos.

**No veo el botón Nota externa.**
Revisa que estés en la lista de comprobantes (**Ventas › Boleta/factura**). Si tu empresa está en **Demostración**, la opción no está disponible.
