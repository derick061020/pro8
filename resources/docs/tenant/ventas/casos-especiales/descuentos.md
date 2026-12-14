---
title: Aplicar descuentos
sidebar_label: Descuentos
description: "Aplica un descuento a toda la venta (descuento global) o solo a un producto, por monto o por porcentaje, en boletas y facturas."
sidebar_position: 2
last_update: 2026-11-03
version: Pro 9 (v9.5)
---

# <i class="ti ti-discount"></i> Aplicar descuentos

Puedes rebajar el precio de dos formas:

- **Descuento global:** A toda la venta; por ejemplo, S/ 4.90 menos en el total.
- **Descuento por producto:** Solo a un producto; por ejemplo, 10 % menos en el aceite.

Los dos pueden ser por **monto** (S/) o por **porcentaje** (%), y el comprobante muestra el descuento por separado.

¿El descuento es después de la venta? Usa una [nota de crédito](/docs/app/ventas/corregir-o-anular/notas-de-credito-y-debito) con el motivo **Descuento global** o **Descuento por ítem**.

---

## <i class="ti ti-receipt-2"></i> 1. Descuento global

### Actívalo (una sola vez)

En [Nuevo Comprobante](/docs/app/ventas/emitir-boleta-o-factura), pulsa el botón de ajustes que está junto al título, **Configuración del detalle**:

<img class="only-light" src="img/descuento-ajustes.png" alt="Ventana Configuración del detalle con Habilitar descuento global (1), Descuento por defecto (2) y Guardar (3)">
<img class="only-dark" src="img/descuento-ajustes-dark.png" alt="Ventana Configuración del detalle con Habilitar descuento global (1), Descuento por defecto (2) y Guardar (3)">

1. **Habilitar descuento global:** Actívalo.
2. **Descuento por defecto:** Si el descuento se escribe por **Monto** o por **Porcentaje**. Igual puedes cambiarlo en cada venta.
3. **Guardar:** Aplica el cambio.

Esta opción se guarda para toda la empresa: activa el descuento global en Nuevo Comprobante, el [Punto de venta](/docs/app/ventas/punto-de-venta#4-configura-el-pos), las cotizaciones y los servicios técnicos.

### Aplícalo en la venta

Agrega los productos. Encima de los totales aparece la fila **Descuento global**:

<img class="only-light" src="img/descuento-global.png" alt="Totales con la fila Descuento global con los botones % y S/ (1), el monto S/ 4.90 (2) y el Total a pagar de S/ 20.00 (3)">
<img class="only-dark" src="img/descuento-global-dark.png" alt="Totales con la fila Descuento global con los botones % y S/ (1), el monto S/ 4.90 (2) y el Total a pagar de S/ 20.00 (3)">

1. **% o S/:** Elige si escribes un porcentaje o un monto.
2. **Monto o porcentaje:** Por ejemplo, `4.90` para descontar S/ 4.90.
3. **Total a pagar:** Ya con el descuento: de S/ 24.90 pasa a **S/ 20.00**. Más arriba, **Descuentos totales** muestra cuánto descontaste.

---

## <i class="ti ti-tag"></i> 2. Descuento por producto

### Actívalo (una sola vez)

En [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#descuentos), pestaña **Contable**, activa **Mostrar sección de Descuentos/Cargos/Atributos por ítem**.

### Aplícalo al agregar el producto

En la ventana **Agregar Producto o Servicio**, elige el producto y abre la nueva sección:

<img class="only-light" src="img/descuento-item.png" alt="Ventana Agregar Producto o Servicio con la sección Agregar Descuentos/Cargos/Atributos especiales abierta (1), Descuentos [+ Agregar] (2), el Tipo de descuento (3), la Descripción (4), el Porcentaje 10 (5) e Ingresar monto fijo (6)">
<img class="only-dark" src="img/descuento-item-dark.png" alt="Ventana Agregar Producto o Servicio con la sección Agregar Descuentos/Cargos/Atributos especiales abierta (1), Descuentos [+ Agregar] (2), el Tipo de descuento (3), la Descripción (4), el Porcentaje 10 (5) e Ingresar monto fijo (6)">

1. **+ Agregar Descuentos/Cargos/Atributos especiales:** Abre la sección.
2. **Descuentos [+ Agregar]:** Agrega una fila de descuento.
3. **Tipo:** Normalmente, **Descuentos que afectan la base imponible del IGV/IVAP** (ver la tabla de abajo).
4. **Descripción:** Por qué descuentas; por ejemplo, `Cliente frecuente`.
5. **Porcentaje:** Por ejemplo, `10` para 10 % menos.
6. **Ingresar monto fijo:** Márcalo si prefieres escribir un monto en soles en vez de un porcentaje.

Pulsa **Agregar**. En el detalle, la columna **Descuento** muestra cuánto se descontó.

---

## <i class="ti ti-scale"></i> ¿Afecta o no la base imponible?

Cada descuento tiene un tipo:

| Tipo | Qué hace |
|---|---|
| **Afecta la base imponible del IGV/IVAP** | El descuento se resta antes de calcular el IGV: baja el IGV de la venta. Es el caso más común en ventas con IGV. |
| **No afecta la base imponible del IGV/IVAP** | El IGV se calcula sobre el precio completo y el descuento se resta después. |

Para el descuento global, el tipo se elige en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#descuentos), pestaña **Contable**, en **Tipo de descuento global**. Para el descuento por producto, lo eliges en cada fila.

:::tip Consejo
Si no estás seguro de qué tipo usar, consúltalo con tu contador antes de cambiarlo.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No veo la fila Descuento global.**
Actívala en **Configuración del detalle** (paso 1). La fila aparece cuando ya agregaste al menos un producto.

**No veo la sección de descuentos al agregar un producto.**
Activa **Mostrar sección de Descuentos/Cargos/Atributos por ítem** en la configuración Avanzado, pestaña **Contable**.

**¿Puedo combinar los dos descuentos?**
Sí. El total muestra la suma en **Descuentos totales**.
