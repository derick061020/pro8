---
title: Emitir una factura de exportación
sidebar_label: Exportación
description: "Emite facturas de exportación de bienes para clientes del extranjero: activa la operación, registra al cliente y genera el comprobante sin IGV."
sidebar_position: 4
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-world-upload"></i> Emitir una factura de exportación

Cuando vendes productos a un cliente del extranjero, emites una **factura de exportación**: sale con el tipo de operación **Exportación de Bienes** y sin IGV.

---

## <i class="ti ti-toggle-right"></i> 1. Activa la exportación (una sola vez)

Activa dos opciones en las [listas de SUNAT](/docs/app/configuracion/sunat/afectaciones-y-tipos-de-operacion):

**1. El tipo de operación.** En [Listado de tipos de operacion](/docs/app/configuracion/sunat/afectaciones-y-tipos-de-operacion#2-listado-de-tipos-de-operacion), activa **Exportación de Bienes**:

<img class="only-light" src="img/exportacion-tipos-operacion.png" alt="Listado de tipos de operación con Exportación de Bienes activado">
<img class="only-dark" src="img/exportacion-tipos-operacion-dark.png" alt="Listado de tipos de operación con Exportación de Bienes activado">

Si exportas servicios, activa el tipo de **Exportación de Servicios** que corresponda.

**2. La afectación.** En **Listado de afectación por producto**, en el grupo **EXPORTACIÓN**, activa **Exportación de bienes o servicios**. Es la misma pantalla que se usa para la [operación exonerada](/docs/app/ventas/casos-especiales/operacion-exonerada#1-activa-la-afectacion-una-sola-vez).

---

## <i class="ti ti-forms"></i> 2. Llena los datos de la factura

En [Nuevo Comprobante](/docs/app/ventas/emitir-boleta-o-factura), con **FACTURA ELECTRÓNICA** elegida:

<img class="only-light" src="img/exportacion-datos.png" alt="Cabecera de Nuevo Comprobante con Tipo Operación en Exportación de Bienes (1), el cliente extranjero Andean Imports LLC (2) y la Moneda (3)">
<img class="only-dark" src="img/exportacion-datos-dark.png" alt="Cabecera de Nuevo Comprobante con Tipo Operación en Exportación de Bienes (1), el cliente extranjero Andean Imports LLC (2) y la Moneda (3)">

1. **Tipo Operación:** Elige **Exportación de Bienes**. Este campo aparece junto a la **Serie** cuando tienes más de un tipo de operación activo.
2. **Cliente:** El cliente del extranjero; por ejemplo, `Andean Imports LLC`. Si es nuevo, pulsa el ícono de la persona con **+** y regístralo con un **Tipo Doc. Identidad** que no sea RUC ni DNI; por ejemplo, **No Domiciliado sin Ruc** o **Pasaporte**.
3. **Moneda:** **Soles** o **Dólares Americanos**. Si eliges dólares, revisa el **Tipo de cambio**.

---

## <i class="ti ti-package-export"></i> 3. Agrega los productos y genera

Agrega los productos como siempre. No tienes que cambiar nada: con la operación de exportación, el sistema les pone solo la afectación **Exportación de bienes o servicios**, y el campo **Afectación Igv** ya no aparece en la ventana del producto.

<img class="only-light" src="img/exportacion-totales.png" alt="Detalle con el producto como Exportación de bienes o servicios (1) y los totales con Op. exportación S/ 24.90 (2), sin IGV, y Total a pagar (3)">
<img class="only-dark" src="img/exportacion-totales-dark.png" alt="Detalle con el producto como Exportación de bienes o servicios (1) y los totales con Op. exportación S/ 24.90 (2), sin IGV, y Total a pagar (3)">

1. **Afectación del producto:** Debajo del nombre dice **Exportación de bienes o servicios**.
2. **Op. exportación:** El monto exportado, sin IGV.
3. **Total a pagar:** Igual al valor de los productos.

Cobra y pulsa **Generar**. La factura sale como cualquier otra y la ves en [Lista de boletas y facturas](/docs/app/ventas/lista-de-boletas-y-facturas).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No veo el campo Tipo Operación.**
Solo aparece cuando tienes activo más de un tipo de operación. Activa **Exportación de Bienes** en [Listado de tipos de operacion](/docs/app/configuracion/sunat/afectaciones-y-tipos-de-operacion#2-listado-de-tipos-de-operacion).

**¿Con qué documento registro al cliente del extranjero?**
Con un **Tipo Doc. Identidad** que no sea RUC ni DNI; por ejemplo, **No Domiciliado sin Ruc**, **Pasaporte** o **Carnet de Extranjeria**. Al registrarlo, elige también su **Nacionalidad**.
