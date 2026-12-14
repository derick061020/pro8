---
title: Vender productos exonerados del IGV
sidebar_label: Operación exonerada
description: "Emite boletas y facturas sin IGV para productos u operaciones exoneradas: activa la afectación Exonerado y úsala en el producto o en cada venta."
sidebar_position: 3
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-receipt-tax"></i> Vender productos exonerados del IGV

Algunos productos u operaciones están **exonerados del IGV** por ley: se venden sin cobrar IGV. En el sistema, eso se indica con la afectación **Exonerado - Operación Onerosa**.

:::warning Advertencia
Usa esta afectación solo si tu producto u operación está exonerada por ley. Si no estás seguro, consúltalo con tu contador antes de emitir.
:::

---

## <i class="ti ti-toggle-right"></i> 1. Activa la afectación (una sola vez)

Abre el [Listado de afectación por producto](/docs/app/configuracion/sunat/afectaciones-y-tipos-de-operacion#1-listado-de-afectacion-por-producto).

<img class="only-light" src="img/exonerado-listado.png" alt="Listado de afectación para productos con Exonerado - Operación Onerosa activado">
<img class="only-dark" src="img/exonerado-listado-dark.png" alt="Listado de afectación para productos con Exonerado - Operación Onerosa activado">

En el grupo **EXONERADO**, activa **Exonerado - Operación Onerosa**. Verás el aviso *"Afectación IGV actualizada correctamente"*.

Solo las afectaciones activas aparecen para elegir en tus productos y ventas. Mira más en [Afectaciones del IGV y tipos de operación](/docs/app/configuracion/sunat/afectaciones-y-tipos-de-operacion).

---

## <i class="ti ti-package"></i> 2. Elige cómo aplicarla

### Si el producto siempre es exonerado

Edita el producto en **Productos/Servicios › Productos** y, en la pestaña **General**, cambia el **Tipo de afectación** a **Exonerado - Operación Onerosa**. Así sale exonerado en todas las ventas, sin hacer nada más.

### Si solo es exonerado en una venta

En [Nuevo Comprobante](/docs/app/ventas/emitir-boleta-o-factura), al agregar el producto:

<img class="only-light" src="img/exonerado-producto.png" alt="Ventana Agregar Producto o Servicio con la casilla Editar marcada (1) y la Afectación Igv en Exonerado - Operación Onerosa (2)">
<img class="only-dark" src="img/exonerado-producto-dark.png" alt="Ventana Agregar Producto o Servicio con la casilla Editar marcada (1) y la Afectación Igv en Exonerado - Operación Onerosa (2)">

1. **Editar:** Márcala para poder cambiar la afectación.
2. **Afectación Igv:** Elige **Exonerado - Operación Onerosa**.

Pulsa **Agregar**.

---

## <i class="ti ti-calculator"></i> 3. Revisa los totales

<img class="only-light" src="img/exonerado-totales.png" alt="Detalle con el producto marcado como Exonerado - Operación Onerosa (1) y los totales con Op. exoneradas S/ 24.90 (2), sin IGV, y Total a pagar S/ 24.90 (3)">
<img class="only-dark" src="img/exonerado-totales-dark.png" alt="Detalle con el producto marcado como Exonerado - Operación Onerosa (1) y los totales con Op. exoneradas S/ 24.90 (2), sin IGV, y Total a pagar S/ 24.90 (3)">

1. **Afectación del producto:** Debajo del nombre dice **Exonerado - Operación Onerosa**.
2. **Op. exoneradas:** El monto exonerado. Ya no aparecen **Op. gravada** ni **IGV**.
3. **Total a pagar:** Igual al precio, porque no se suma IGV.

Cobra y pulsa **Generar** como en cualquier venta. Funciona igual en boletas y facturas.

:::tip Consejo
Puedes mezclar en un mismo comprobante productos gravados y exonerados. Los totales los muestran por separado: **Op. gravada** con su IGV y **Op. exoneradas** sin IGV.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No aparece Exonerado en la lista de Afectación Igv.**
Actívalo en [Listado de afectación por producto](/docs/app/configuracion/sunat/afectaciones-y-tipos-de-operacion#1-listado-de-afectacion-por-producto) (paso 1).

**No puedo cambiar la Afectación Igv al agregar el producto.**
Marca primero la casilla **Editar**.

**¿Qué diferencia hay entre exonerado e inafecto?**
Las dos se venden sin IGV, pero por motivos legales distintos. Tu contador te dirá cuál corresponde a tu producto. **Inafecto - Operación Onerosa** también está en el listado de afectaciones.
