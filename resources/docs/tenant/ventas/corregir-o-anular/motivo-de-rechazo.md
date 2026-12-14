---
title: Ver el motivo de rechazo de un comprobante
sidebar_label: Motivo de rechazo
description: "Encuentra por qué SUNAT rechazó una factura o boleta, entiende el mensaje y emite un comprobante nuevo con los datos corregidos."
sidebar_position: 4
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-alert"></i> Ver el motivo de rechazo de un comprobante

Cuando SUNAT **rechaza** un comprobante, te dice por qué. Ese mensaje te indica qué dato corregir antes de emitir uno nuevo.

:::danger Importante
Un comprobante **Rechazado** no tiene validez ante SUNAT y su número no se vuelve a usar. No se corrige ni se anula: emites uno **nuevo** con los datos corregidos.
:::

---

## <i class="ti ti-list-search"></i> 1. Busca el comprobante rechazado

1. Haz clic en **Ventas** y luego en **Boleta/factura**.
2. Si tienes muchos comprobantes, pulsa **Mostrar filtros** y en **Estado** elige **Rechazado** (más detalles en [Lista de boletas y facturas](/docs/app/ventas/lista-de-boletas-y-facturas)).
3. Pulsa **…** en la fila del comprobante y elige **Opciones**.

<img class="only-light" src="img/rechazo-lista.png" alt="Factura FF01-232 con el estado Rechazado (1) y su menú de acciones abierto en Opciones (2)">
<img class="only-dark" src="img/rechazo-lista-dark.png" alt="Factura FF01-232 con el estado Rechazado (1) y su menú de acciones abierto en Opciones (2)">

1. **Rechazado:** SUNAT no aceptó el comprobante.
2. **Opciones:** Abre la ventana del comprobante con la respuesta de SUNAT.

---

## <i class="ti ti-message-report"></i> 2. Lee el motivo

Arriba de la ventana, en **rojo**, está la respuesta de SUNAT.

<img class="only-light" src="img/rechazo-motivo.png" alt="Ventana Opciones de la factura FF01-232 con el motivo del rechazo de SUNAT en rojo (1)">
<img class="only-dark" src="img/rechazo-motivo-dark.png" alt="Ventana Opciones de la factura FF01-232 con el motivo del rechazo de SUNAT en rojo (1)">

1. **Motivo del rechazo:** Por ejemplo, *"El dato ingresado en el tipo de documento de identidad del receptor no esta permitido."* SUNAT no aceptó el documento del cliente para ese tipo de comprobante.

Al emitir, el sistema ya te muestra este mismo mensaje; desde **Opciones** lo vuelves a ver cuando quieras.

El color del mensaje te dice qué pasó:

| Color | Qué significa |
|---|---|
| **Rojo** | SUNAT rechazó el comprobante, o el envío falló y el comprobante quedó por enviar. |
| **Amarillo** | SUNAT lo aceptó, pero con **observaciones**. Es válido; corrige el dato en los siguientes. |

:::tip Busca el mensaje en el catálogo
Si no entiendes el mensaje, cópialo y búscalo en el [Catálogo de errores SUNAT](/docs/admin/sunat-errores). Ahí encuentras su código y en qué parte del comprobante está el problema.
:::

---

## <i class="ti ti-file-plus"></i> 3. Emite un comprobante nuevo

1. Corrige el dato que indica el mensaje: por ejemplo, el documento del cliente, la serie o los impuestos de un producto.
2. Emite un comprobante nuevo, desde [Emitir una boleta o factura](/docs/app/ventas/emitir-boleta-o-factura) o desde donde vendiste.
3. Avísale a tu cliente que el comprobante válido es el nuevo.

El comprobante rechazado queda en la lista como registro. No hace falta anularlo: [Anular](/docs/app/ventas/corregir-o-anular/anular-un-comprobante) solo aplica a comprobantes **Aceptado**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**La ventana Opciones no muestra ningún mensaje.**
Las boletas que se envían en un [resumen diario](/docs/app/comprobantes-pendientes/resumen-diario-de-boletas) reciben la respuesta en el resumen, no una por una. Revisa el resumen en **Comprobantes pendientes**.

**El comprobante está en Registrado con un aviso rojo, no en Rechazado.**
SUNAT no respondió o el envío falló: el comprobante no fue rechazado. Pasa el mouse sobre el aviso para ver el detalle y revisa [Comprobantes no enviados](/docs/app/comprobantes-pendientes/comprobantes-no-enviados).

**El motivo dice "El código de local anexo consignado no se encuentra declarado en el RUC".**
El código de la sucursal con la que emites no coincide con un local de tu RUC. Mira [Rechazo por código de local anexo](/docs/app/ventas/corregir-o-anular/codigo-de-local-anexo).

**¿Puedo volver a enviar el comprobante rechazado?**
No. SUNAT ya respondió y no lo aceptará aunque lo envíes de nuevo. Emite uno nuevo con los datos corregidos.
