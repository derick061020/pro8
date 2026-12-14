---
title: Cobrar el impuesto a las bolsas plásticas (ICBPER)
sidebar_label: Bolsas plásticas (ICBPER)
description: "Registra tus bolsas plásticas con el ICBPER y el sistema suma el impuesto por cada bolsa en tus boletas, facturas y ventas del POS."
sidebar_position: 8
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-shopping-bag"></i> Cobrar el impuesto a las bolsas plásticas (ICBPER)

Por cada bolsa plástica que entregas a tu cliente se cobra el **ICBPER**, un impuesto fijo por bolsa, y va detallado en el comprobante. En el sistema registras la bolsa como un producto más y el impuesto se suma solo.

Por ejemplo, con un ICBPER de **S/ 0.50** por bolsa, 3 bolsas a S/ 0.20 suman **S/ 0.60** más **S/ 1.50** de impuesto: **S/ 2.10**.

---

## <i class="ti ti-settings"></i> 1. Revisa el monto por bolsa

Haz clic en **Configuración y más** en el menú lateral y abre [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada). En la pestaña **Contable**, tarjeta **Impuestos y Tributación**:

<img class="only-light" src="img/icbper-config.png" alt="Pestaña Contable de Configuración avanzada, tarjeta Impuestos y Tributación, con Impuesto bolsa plástica en 0.50 (1)">
<img class="only-dark" src="img/icbper-config-dark.png" alt="Pestaña Contable de Configuración avanzada, tarjeta Impuestos y Tributación, con Impuesto bolsa plástica en 0.50 (1)">

1. **Impuesto bolsa plástica:** El monto por bolsa; en 2026 es `0.50`. Se guarda al cambiarlo y se aplica a todos tus productos.

---

## <i class="ti ti-package"></i> 2. Registra la bolsa como producto

Crea un producto por cada tipo de bolsa que entregas; por ejemplo, `Bolsa plástica mediana` con el código interno `BOL-001` y su precio de venta, `S/ 0.20`. En la ficha, marca **Impuesto a la Bolsa Plástica**: mira [Registrar un producto](/docs/app/productos/registrar-un-producto#1-llena-los-datos-principales).

---

## <i class="ti ti-receipt"></i> 3. Agrega las bolsas a la venta

En [Nuevo Comprobante](/docs/app/ventas/emitir-boleta-o-factura) o en el [Punto de venta](/docs/app/ventas/punto-de-venta), agrega los productos y luego las bolsas que entregas, con su cantidad:

<img class="only-light" src="img/icbper-comprobante.png" alt="Nuevo comprobante con 3 Bolsa plástica mediana (1), la fila ICBPER de S/ 1.50 (2) y el Total a pagar de S/ 2.10 (3)">
<img class="only-dark" src="img/icbper-comprobante-dark.png" alt="Nuevo comprobante con 3 Bolsa plástica mediana (1), la fila ICBPER de S/ 1.50 (2) y el Total a pagar de S/ 2.10 (3)">

1. **La bolsa:** Debajo del nombre se ve su impuesto; por ejemplo, **ICBPER: S/ 1.50** por 3 bolsas.
2. **ICBPER:** El impuesto de todas las bolsas del comprobante.
3. **Total a pagar:** Incluye el ICBPER.

El comprobante sale con el ICBPER detallado, como pide SUNAT.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No se suma el ICBPER.**
Revisa que la bolsa tenga marcada **Impuesto a la Bolsa Plástica** en su ficha.

**Cambió el monto del impuesto.**
Actualiza **Impuesto bolsa plástica** en la configuración (paso 1). Los comprobantes ya emitidos no cambian.
