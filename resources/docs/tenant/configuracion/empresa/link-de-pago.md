---
title: Link de pago
description: "Genera un link para que tu cliente pague en línea una factura al crédito o un monto libre, cópialo y envíaselo, y revisa cuáles ya se pagaron."
sidebar_position: 5
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-link"></i> Link de pago

Un link de pago es una página donde tu cliente paga con tarjeta, sin ir a tu local. Sirve para cobrar el saldo de una factura al crédito o un monto libre, como un adelanto.

:::info Antes de empezar
Activa una pasarela de pago (**Mercado Pago**, **Culqi** o **Izipay**) en [Datos de tu empresa](/docs/app/configuracion/empresa/datos-de-tu-empresa#3-validador-de-documentos-y-pagos-en-linea). Sin pasarela, el link se genera pero tu cliente no ve el botón para pagar.
:::

---

## <i class="ti ti-list-details"></i> 1. Revisa tus links

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Empresa**, elige **Generador de link de pago**:

<img class="only-light" src="img/cfg-links.png" alt="Links de pago con Nuevo (1), los links de Clientes - Varios por 200.00 y de Distribuidora El Progreso S.A.C. por 750.00 con su Estado Pendiente (2), el botón Copiar (3), el Total (4) y el menú de opciones (5)">
<img class="only-dark" src="img/cfg-links-dark.png" alt="Links de pago con Nuevo (1), los links de Clientes - Varios por 200.00 y de Distribuidora El Progreso S.A.C. por 750.00 con su Estado Pendiente (2), el botón Copiar (3), el Total (4) y el menú de opciones (5)">

1. **Nuevo:** Genera un link (paso 2).
2. **Estado:** **Pendiente** o **Pagado**.
3. **Copiar:** Copia el link para enviárselo a tu cliente por WhatsApp o correo.
4. **Total:** El monto que cobra el link.
5. **⋯:** Solo en los links pendientes: **Marcar como pagado**, **Editar** o **Eliminar**.

---

## <i class="ti ti-link-plus"></i> 2. Genera un link

Pulsa **Nuevo**:

<img class="only-light" src="img/cfg-link-nuevo.png" alt="Ventana Nuevo link de pago con Agregar cliente (1) y Agregar comprobantes (2) activados, el Cliente Distribuidora El Progreso S.A.C. (3), la Factura con Agregar (4), la factura FF01-236 con su Pendiente y su Monto a pagar 750.00 (5), el Total a cobrar (6) y Guardar (7)">
<img class="only-dark" src="img/cfg-link-nuevo-dark.png" alt="Ventana Nuevo link de pago con Agregar cliente (1) y Agregar comprobantes (2) activados, el Cliente Distribuidora El Progreso S.A.C. (3), la Factura con Agregar (4), la factura FF01-236 con su Pendiente y su Monto a pagar 750.00 (5), el Total a cobrar (6) y Guardar (7)">

1. **Agregar cliente:** Actívalo para asociar el link a un cliente. Si no, el link sale a nombre de **Clientes - Varios**.
2. **Agregar comprobantes:** Actívalo para cobrar facturas del cliente.
3. **Cliente:** Por ejemplo, **Distribuidora El Progreso S.A.C.**
4. **Factura:** Busca la factura por su serie o número, por ejemplo `236`, y pulsa **Agregar**. Solo salen las facturas al crédito con saldo pendiente.
5. **Monto a pagar:** Viene con todo el **Pendiente**; por ejemplo, `750`. Bájalo si el cliente pagará solo una parte.
6. **Total a cobrar:** La suma de los montos a pagar. Sin comprobantes, escribe el monto; por ejemplo, `200` para un adelanto.
7. **Guardar:** El sistema confirma "Link generado con éxito".

Luego pulsa **Copiar** en la lista y envíale el link a tu cliente.

:::tip Consejo
También puedes generarlo desde la [lista de comprobantes](/docs/app/ventas/lista-de-boletas-y-facturas): en el menú de una factura al crédito, elige **Link de pago**. El sistema crea el link por el saldo pendiente y lo muestra con **Copiar link**.
:::

---

## <i class="ti ti-credit-card"></i> 3. Tu cliente paga

Al abrir el link, tu cliente ve el **Detalle del Pago** (tu empresa, las facturas o el concepto y el importe en soles) y el botón de tu pasarela. Si activaste más de una, el link usa una sola, en este orden: **Izipay**, **Culqi** y **Mercado Pago**.

Cuando paga, el link pasa a **Pagado** y el sistema registra el pago en sus facturas. Si el link no tenía facturas, lo registra como un ingreso.

Si tu cliente te pagó por otro medio, como una transferencia, abre el menú **⋯** del link y elige **Marcar como pagado**: el sistema registra los pagos de sus facturas.

:::note Nota
- El link de pago no acepta Yape, aunque lo hayas configurado en tu empresa.
- Antes de entregar un pedido, revisa en el panel de tu pasarela que el pago llegó.
- Un link pagado no se puede editar ni eliminar.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No encuentro la factura al buscarla.**
Solo aparecen las facturas al crédito con saldo pendiente del cliente elegido. Las boletas y notas de venta no se cobran con link: genera un link sin comprobantes por el monto.

**Mi cliente abre el link y no ve el botón para pagar.**
No tienes una pasarela activa. Actívala en [Datos de tu empresa](/docs/app/configuracion/empresa/datos-de-tu-empresa#3-validador-de-documentos-y-pagos-en-linea).
