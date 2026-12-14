---
title: Comprobantes de contingencia
description: "Si no pudiste emitir electrónicamente y entregaste un comprobante impreso, regístralo después en el sistema con una serie de contingencia de 4 dígitos para informarlo a SUNAT."
sidebar_position: 5
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-alert-triangle"></i> Comprobantes de contingencia

Cuando, por causas ajenas a ti, no puedes emitir tus comprobantes electrónicos, SUNAT te permite entregar comprobantes **impresos** (de talonario). Después debes informarlos: en el sistema lo haces registrando cada comprobante impreso con una **serie de contingencia**, la misma serie numérica de tu talonario.

:::info Antes de empezar
Revisa el procedimiento de contingencia de SUNAT y los plazos para informar con tu contador. Esta guía explica cómo registrar el comprobante en el sistema.
:::

---

## <i class="ti ti-list-numbers"></i> 1. Crea la serie de contingencia

Haz clic en **Configuración y más**, luego en **Sucursales & Series**, y pulsa **Series** en tu sucursal. Pulsa **Nuevo**:

<img class="only-light" src="img/contingencia-serie.png" alt="Ventana de series con el Tipo de documento (1), la serie de 4 dígitos (2), el Correlativo (3), Contingencia (4) y el botón para guardar (5)">
<img class="only-dark" src="img/contingencia-serie-dark.png" alt="Ventana de series con el Tipo de documento (1), la serie de 4 dígitos (2), el Correlativo (3), Contingencia (4) y el botón para guardar (5)">

1. **Tipo de documento:** Por ejemplo, **FACTURA ELECTRÓNICA**. Con contingencia puedes elegir factura, boleta, notas de crédito y débito y guía de remisión.
2. **Serie:** La de tu talonario: 4 dígitos; por ejemplo, `0001`.
3. **Correlativo:** El último número que ya registraste de ese talonario. El siguiente comprobante continúa desde ahí: con `124`, el primero será el `125`.
4. **Contingencia:** Márcalo antes de escribir la serie.
5. **Guardar:** El botón con el check. La serie aparece en la lista con la etiqueta **CONTINGENCIA**.

---

## <i class="ti ti-file-plus"></i> 2. Registra el comprobante impreso

Haz clic en **Ventas** y crea el comprobante como siempre: mira [Emitir una boleta o factura](/docs/app/ventas/emitir-boleta-o-factura). Antes de generarlo, pulsa **Información adicional**:

<img class="only-light" src="img/contingencia-switch.png" alt="Panel Información Adicional con ¿Es comprobante de contingencia? activado (1)">
<img class="only-dark" src="img/contingencia-switch-dark.png" alt="Panel Información Adicional con ¿Es comprobante de contingencia? activado (1)">

1. Activa **¿Es comprobante de contingencia?**: la **Serie** cambia sola a tu serie de contingencia; por ejemplo, `0001`.

Llena el cliente y los productos igual que en el comprobante impreso y pulsa **Generar**. El comprobante se envía a SUNAT como cualquier otro; por ejemplo, **0001-125**.

:::warning Advertencia
Si **Serie** queda vacía al activar la opción, no tienes una serie de contingencia para ese tipo de comprobante en tu sucursal: créala en el paso 1.
:::

---

## <i class="ti ti-list-details"></i> 3. Revisa tus comprobantes de contingencia

Haz clic en **Comprobantes avanzados** y luego en **Documentos de contingencia**:

<img class="only-light" src="img/contingencia-lista.png" alt="Documentos de contingencia con la factura 0001-125 (1), su Estado (2), las descargas (3) y Opciones (4)">
<img class="only-dark" src="img/contingencia-lista-dark.png" alt="Documentos de contingencia con la factura 0001-125 (1), su Estado (2), las descargas (3) y Opciones (4)">

1. **Número:** El comprobante con su tipo; por ejemplo, `0001-125` **FACTURA ELECTRÓNICA**.
2. **Estado:** Por ejemplo, **Aceptado**. Pasa el mouse sobre el estado para leer la respuesta de SUNAT.
3. **Descargas:** **XML**, **PDF** y **CDR**.
4. **Opciones:** Imprime el comprobante o envíalo por correo o WhatsApp. Si una factura quedó sin enviar, aparece también **Reenviar**.

Con **Mostrar columnas** agregas **Usuario** y otros totales a la tabla.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Dice "El formato de la serie es inválido".**
La serie de contingencia de una factura o boleta tiene 4 dígitos, sin letras; por ejemplo, `0001`.

**Dice "La serie ya ha sido registrada".**
Esa serie ya existe en el sistema. Revisa la lista de series de tu sucursal.

**¿Mis comprobantes de contingencia aparecen también en la lista de ventas?**
Sí: son comprobantes como los demás. En **Documentos de contingencia** ves solo los de series de contingencia.
