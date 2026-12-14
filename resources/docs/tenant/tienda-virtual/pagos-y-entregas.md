---
title: Pagos y entregas
description: "Elige cómo te pagan en tu tienda virtual (pago contra entrega, transferencia, Yape, Culqi, Mercado Pago o Izipay) y cómo entregas: delivery por zonas o recojo en tienda."
sidebar_position: 3
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-truck-delivery"></i> Pagos y entregas

Decide cómo te pagan tus clientes y cómo reciben su pedido. Todo está en **Tienda Virtual › Configuración**.

---

## <i class="ti ti-credit-card"></i> 1. Elige cómo te pagan

Abre la pestaña **Pasarelas de pago**:

<img class="only-light" src="img/tv-pasarelas.png" alt="Pasarelas de pago con Habilitar transferencia bancaria y la cuenta del BCP (1) y Habilitar pago contra entrega con su Título y Descripción (2)">
<img class="only-dark" src="img/tv-pasarelas-dark.png" alt="Pasarelas de pago con Habilitar transferencia bancaria y la cuenta del BCP (1) y Habilitar pago contra entrega con su Título y Descripción (2)">

1. **Habilitar transferencia bancaria:** Marca las cuentas que verá el cliente; por ejemplo, la cuenta corriente del **BCP**. Las cuentas se registran en el [Destinos de cobro](/docs/app/configuracion/general/destinos-de-cobro).
2. **Habilitar pago contra entrega:** El cliente paga al recibir o al recoger. Escribe el **Título** y la **Descripción** que verá; por ejemplo, `Paga en efectivo o con Yape al recibir tu pedido.` Con **Solo aplicar en recojo en tienda**, solo se ofrece a quien recoge.

Además puedes activar **Yape**, **Mercado Pago**, **Culqi** o **Izipay**. Esas opciones aparecen cuando la pasarela está configurada en **Configuración y más › Empresa**, en **Configuración de pagos**: mira [Validador de documentos y pagos en línea](/docs/app/configuracion/empresa/datos-de-tu-empresa#3-validador-de-documentos-y-pagos-en-linea). Culqi e Izipay no se usan juntas: si activas una, la otra se desactiva.

Pulsa **Guardar**.

| Si el cliente paga con… | Qué pasa al confirmar el pedido |
|---|---|
| Pago contra entrega, transferencia o Yape | Se registra el pedido con **Pago pendiente**. Tú confirmas el pago en [Pedidos](/docs/app/tienda-virtual/gestiona-tus-pedidos). |
| Culqi, Mercado Pago o Izipay (tarjeta) | El pago se aprueba en línea y el sistema genera el comprobante al momento. |

---

## <i class="ti ti-map-pin"></i> 2. Define dónde entregas

Abre la pestaña **Zonas de delivery**:

<img class="only-light" src="img/tv-zonas.png" alt="Zonas de delivery con las zonas Lima Centro y Lima Sur, su Precio y su Cobertura (1), el Mensaje sin cobertura (2) y Habilitar recojo en tienda con la Oficina Principal (3)">
<img class="only-dark" src="img/tv-zonas-dark.png" alt="Zonas de delivery con las zonas Lima Centro y Lima Sur, su Precio y su Cobertura (1), el Mensaje sin cobertura (2) y Habilitar recojo en tienda con la Oficina Principal (3)">

1. **Zonas:** Cada zona tiene un **Nombre**, un **Precio** de envío y su **Cobertura** (departamento, provincia y distrito); por ejemplo, **Lima Centro** a S/ 8.00 para Cercado de Lima y **Lima Sur** a S/ 12.00 para Santiago de Surco. Guarda cada zona con su botón. Con **Duplicar** creas otra parecida.
2. **Mensaje sin cobertura:** Lo que ve el cliente si su dirección no está en ninguna zona; por ejemplo, `Por ahora no llegamos a tu distrito. Puedes recoger tu pedido en tienda.`
3. **Habilitar recojo en tienda:** El cliente puede recoger su pedido gratis. Debajo marcas qué sucursales atienden recojos.

:::note Nota
El precio del envío incluye IGV: en el comprobante se separa en valor e IGV, igual que los productos.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No aparece Yape, Culqi ni Mercado Pago en Pasarelas de pago.**
La pasarela no está configurada en **Configuración de pagos** de tu empresa.

**Al activar Habilitar recojo en tienda sale un error.**
Llena el **Email** y el **Teléfono** de la pestaña **Información**: mira [Configura tu tienda virtual](/docs/app/tienda-virtual/configura-tu-tienda).
