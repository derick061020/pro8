---
title: Campos personalizados
description: "Agrega tus propios campos, como Orden de compra o Forma de entrega, a tus facturas, boletas, notas de venta, guías, pedidos y cotizaciones."
sidebar_position: 2
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-forms"></i> Campos personalizados

Con los **campos personalizados** agregas datos propios de tu negocio a tus documentos; por ejemplo, el número de **Orden de compra** de tu cliente o la **Forma de entrega**. Aparecen al emitir y, si quieres, en el PDF.

---

## <i class="ti ti-list-details"></i> 1. Revisa tus campos

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Avanzado**, elige **Campos personalizados**:

<img class="only-light" src="img/cfg-campos.png" alt="Campos Personalizados con Nuevo (1), los campos Orden de compra y Forma de entrega con su Tipo (2) y si es Requerido (3), los interruptores para mostrarlos en Factura/Boleta, Nota de venta, Guía de remisión, Pedido y Cotización (4), y Editar (5)">
<img class="only-dark" src="img/cfg-campos-dark.png" alt="Campos Personalizados con Nuevo (1), los campos Orden de compra y Forma de entrega con su Tipo (2) y si es Requerido (3), los interruptores para mostrarlos en Factura/Boleta, Nota de venta, Guía de remisión, Pedido y Cotización (4), y Editar (5)">

1. **Nuevo:** Crea un campo (paso 2).
2. **Tipo:** Qué se escribe en el campo; por ejemplo, **Texto** o **Selección**.
3. **Requerido:** Si es obligatorio llenarlo.
4. **Factura/Boleta**, **Nota de venta**, **Guía de remisión**, **Pedido** y **Cotización:** Enciende los documentos donde aparece el campo. Se guarda al momento.
5. **Editar:** Cambia el campo.

---

## <i class="ti ti-plus"></i> 2. Crea un campo

Pulsa **Nuevo**:

<img class="only-light" src="img/cfg-campo.png" alt="Ventana Editar campo personalizado de Forma de entrega con Nombre (1), Tipo de Campo Selección (2), Requerido (3), Mostrar en PDF (4) y las Opciones Recojo en tienda, Delivery y Agencia (5)">
<img class="only-dark" src="img/cfg-campo-dark.png" alt="Ventana Editar campo personalizado de Forma de entrega con Nombre (1), Tipo de Campo Selección (2), Requerido (3), Mostrar en PDF (4) y las Opciones Recojo en tienda, Delivery y Agencia (5)">

1. **Nombre:** Por ejemplo, `Forma de entrega`.
2. **Tipo de Campo:** **Texto**, **Número**, **Área de texto** (varias líneas), **Selección** (una opción de una lista), **Casilla de verificación** o **Fecha**.
3. **Requerido:** En **Sí**, no se puede emitir sin llenarlo: el sistema avisa "Campos personalizados incompletos".
4. **Mostrar en PDF:** En **Sí**, el campo sale en el PDF.
5. **Opciones:** Solo para **Selección** y **Casilla de verificación**. Una por línea o separadas por comas; por ejemplo, `Recojo en tienda`, `Delivery` y `Agencia`.

Pulsa **Guardar** y enciende en la lista los documentos donde debe aparecer.

---

## <i class="ti ti-file-invoice"></i> 3. Llénalo al emitir

El campo aparece en el formulario de cada documento que encendiste; por ejemplo, en Nuevo Comprobante. En las listas de esos documentos también aparece como columna, y puedes llenarlo o corregirlo ahí mismo.

:::note Nota
- En el PDF, los campos salen solo en el formato A4 de las plantillas **default** y **modern-2027**. No salen en el ticket ni en A5.
- No cambies el **Nombre** de un campo que ya usaste: los documentos anteriores pierden su valor en ese campo.
:::
