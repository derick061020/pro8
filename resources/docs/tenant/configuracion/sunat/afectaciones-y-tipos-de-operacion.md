---
title: Afectaciones del IGV y tipos de operación
sidebar_label: Afectaciones y tipos de operación
description: "Activa las afectaciones del IGV (exonerado, inafecto, exportación) y los tipos de operación que usas al facturar, desde las listas de SUNAT."
sidebar_position: 6
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-list-check"></i> Afectaciones del IGV y tipos de operación

Al facturar, cada producto tiene una **afectación del IGV** (por ejemplo, gravado o exonerado) y cada comprobante tiene un **tipo de operación** (por ejemplo, venta interna o exportación). Las dos salen de listas oficiales de SUNAT.

El sistema trae activas solo las más usadas: **Gravado - Operación Onerosa**, **Inafecto - Operación Onerosa** y **Venta interna**. Si necesitas otra, actívala aquí. **Solo las opciones activas aparecen para elegir** en tus productos y en tus ventas.

Para entrar, haz clic en **Configuración y más**, luego en **Configuraciones Globales**, y ve a la sección **SUNAT**:

<img class="only-light" src="img/config-sunat.png" alt="Configuraciones Globales con la sección SUNAT: Listado de afectación por producto (1) y Listado de tipos de operacion (2)">
<img class="only-dark" src="img/config-sunat-dark.png" alt="Configuraciones Globales con la sección SUNAT: Listado de afectación por producto (1) y Listado de tipos de operacion (2)">

1. **Listado de afectación por producto:** Las afectaciones del IGV.
2. **Listado de tipos de operacion:** Los tipos de operación.

---

## <i class="ti ti-percentage"></i> 1. Listado de afectación por producto

<img class="only-light" src="img/config-afectaciones.png" alt="Listado de afectación para productos agrupado en GRAVADO, EXONERADO, INAFECTO y EXPORTACIÓN, con el grupo (1), el interruptor Activo (2) y la Descripción (3)">
<img class="only-dark" src="img/config-afectaciones-dark.png" alt="Listado de afectación para productos agrupado en GRAVADO, EXONERADO, INAFECTO y EXPORTACIÓN, con el grupo (1), el interruptor Activo (2) y la Descripción (3)">

1. **Grupo:** Las afectaciones están agrupadas en **GRAVADO (AFECTO A IGV)**, **EXONERADO**, **INAFECTO** y **EXPORTACIÓN**.
2. **Activo:** Enciéndelo para que la afectación aparezca al elegir. Verás el aviso *"Afectación IGV actualizada correctamente"*.
3. **Descripción:** El nombre oficial; por ejemplo, **Exonerado - Operación Onerosa**.

Las afectaciones que más se activan:

| Afectación | Para qué | Guía |
|---|---|---|
| **Exonerado - Operación Onerosa** | Productos exonerados del IGV. | [Operación exonerada](/docs/app/ventas/casos-especiales/operacion-exonerada) |
| **Exportación de bienes o servicios** | Ventas al extranjero. | [Exportación](/docs/app/ventas/casos-especiales/exportacion) |

---

## <i class="ti ti-list-details"></i> 2. Listado de tipos de operacion

<img class="only-light" src="img/exportacion-tipos-operacion.png" alt="Listado de tipos de operación con Exportación de Bienes activado">
<img class="only-dark" src="img/exportacion-tipos-operacion-dark.png" alt="Listado de tipos de operación con Exportación de Bienes activado">

Funciona igual: enciende **Activo** en el tipo que necesitas. Verás el aviso *"Tipo de operacion actualizado correctamente"*.

Cuando tienes más de un tipo de operación activo, Nuevo Comprobante muestra el campo **Tipo Operación** junto a la **Serie**, para que elijas en cada venta. Por ejemplo, activa **Exportación de Bienes** para emitir [facturas de exportación](/docs/app/ventas/casos-especiales/exportacion).

:::warning Advertencia
Activa solo lo que de verdad usas: cada opción activa aparece en las listas de tus vendedores. Si no estás seguro de qué afectación o tipo de operación corresponde a tu caso, consúltalo con tu contador.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Desactivé una afectación. ¿Qué pasa con los productos que la usaban?**
Sus comprobantes ya emitidos no cambian. Para ventas nuevas, revisa la afectación de esos productos.

**¿Puedo cambiar el tipo de operación de un comprobante ya emitido?**
No. Un comprobante aceptado no se edita: corrígelo con una [nota de crédito](/docs/app/ventas/corregir-o-anular/notas-de-credito-y-debito) y emite uno nuevo.
