---
title: Cómo se conectan los documentos de venta
sidebar_label: Cómo se conectan
description: "Qué documento usar en cada etapa de una venta, desde la oportunidad hasta el comprobante y la guía, y cuáles descuentan stock."
sidebar_position: 0
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-route"></i> Cómo se conectan los documentos de venta

Una venta puede pasar por varias etapas antes de la factura o boleta. Cada etapa tiene su documento, y cada documento se convierte en el siguiente con los datos ya llenos: no vuelves a escribir el cliente ni los productos.

No tienes que usar todas las etapas. Una venta de mostrador va directo al comprobante; una venta grande puede empezar con una oportunidad.

---

## <i class="ti ti-arrows-right"></i> Las etapas de una venta

| Etapa | Documento | Para qué |
|---|---|---|
| 1. El cliente muestra interés | [Oportunidad de venta](/docs/app/preventa/oportunidad-de-venta) | Anotar qué necesita, con sus archivos. |
| 2. Le das precios | [Cotización](/docs/app/preventa/cotizaciones) | Enviarle una propuesta formal. |
| 3. El cliente acepta | [Pedido](/docs/app/preventa/pedidos) o [contrato](/docs/app/preventa/contratos) | Separar la mercadería o dejar el acuerdo por escrito. |
| 4. Entregas y cobras | [Boleta o factura](/docs/app/ventas/emitir-boleta-o-factura), o [nota de venta](/docs/app/ventas/notas-de-venta) | La venta. |
| 5. Trasladas la mercadería | Guía de remisión | Llevar los productos al cliente. |

---

## <i class="ti ti-git-branch"></i> Desde cada documento puedes generar

| Desde | Puedes generar |
|---|---|
| **Oportunidad de venta** | Cotización · Orden de compra |
| **Cotización** | Boleta o factura · Nota de venta · Pedido · Contrato · Guía |
| **Pedido** | Boleta, factura o nota de venta · Guía |
| **Nota de venta** | Boleta o factura · Guía |
| **Servicio de soporte técnico** | Boleta, factura o nota de venta |

Cada documento guarda de dónde vino. Por ejemplo, la lista de **Contratos** muestra la cotización de origen y la de **Pedidos**, los comprobantes que salieron de cada pedido.

:::tip Consejo
Los caminos más comunes son:

- **Venta de mostrador:** Boleta o factura.
- **Venta a crédito o por confirmar:** Nota de venta → Boleta o factura.
- **Venta a una empresa:** Cotización → Pedido → Factura → Guía.
- **Proyecto grande:** Oportunidad de venta → Cotización → Contrato → Factura.
:::

---

## <i class="ti ti-packages"></i> ¿Cuándo baja el stock?

El stock baja **una sola vez** en todo el camino, en el primer documento que lo descuenta:

| Documento | ¿Descuenta stock? |
|---|---|
| Oportunidad de venta, cotización, contrato | No |
| Servicio de soporte técnico | No |
| **Pedido** | **Sí**, al registrarlo. Vuelve si lo anulas. |
| **Nota de venta** | **Sí** |
| **Boleta o factura** | **Sí**, salvo que venga de un pedido o de una nota de venta, porque ya se descontó. |

Así, si conviertes un pedido de 10 bolsas de arroz en factura, el stock baja 10, no 20.

---

## <i class="ti ti-user-check"></i> Si eres vendedor

Algunas conversiones necesitan un permiso que activa el administrador en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#permisos-de-los-vendedores), pestaña **Visual**, dentro de **Los vendedores pueden convertir**:

| Para | Permiso |
|---|---|
| Cotización → Boleta o factura | **Cotización → Comprobante** |
| Cotización → Pedido | **Cotización → Pedido** |
| Pedido u oportunidad → siguiente documento | **Pedido → Comprobante y Oportunidad → Cotización** |
