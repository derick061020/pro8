---
title: Guías de remisión
sidebar_label: 2. Guías de remisión
icon: truck
sidebar_position: 2
description: "Cómo emitir guías de remisión remitente (transporte privado o público) y transportista desde la app Búho Pro, también a partir de una boleta o factura."
updated: 2026-11-24
---

# Guías de remisión

En **Pro** emites guías de remisión **remitente** (con transporte privado o público) y **transportista**, y las envías a SUNAT como en el facturador web.

:::note Antes de empezar
- Tu establecimiento necesita una **serie de guía** (por ejemplo T001) para cada tipo que vas a usar. Las configura tu administrador en el facturador.
- Todos los productos deben tener **código interno**.
:::

## 1. Revisa tus guías

Toca el módulo **Guías de remisión** en el inicio.

<img class="only-light" src="img/app-pro-guias.png" alt="Guías de remisión con los filtros por tipo y estado (1), el número y tipo de cada guía (2) y su destinatario, fecha y peso del traslado (3)">
<img class="only-dark" src="img/app-pro-guias-dark.png" alt="Guías de remisión con los filtros por tipo y estado (1), el número y tipo de cada guía (2) y su destinatario, fecha y peso del traslado (3)">

1. Filtros por tipo (**Remitente**, **Transportista**) y por estado en SUNAT (**Registrado**, **Enviado**, **Aceptado**, **Rechazado**).
2. El número de la guía y su tipo.
3. El destinatario, la fecha y el peso del traslado. A la derecha, su estado.

Toca una guía para verla en **Ticket** o **A4** e imprimirla o compartirla.

## 2. Elige los productos

Toca **+** arriba a la derecha (o el **+** del módulo en el inicio), agrega los productos como en una venta y toca **Continuar**.

## 3. Completa la guía

<img class="only-light" src="img/app-pro-guia-nueva.png" alt="Nueva guía de remisión: tipo de guía (01), destinatario (02), productos (03), traslado con motivo, fecha y peso (04), ruta (05), conductor y vehículo (06), información adicional (07) y Emitir guía de remisión">
<img class="only-dark" src="img/app-pro-guia-nueva-dark.png" alt="Nueva guía de remisión: tipo de guía (01), destinatario (02), productos (03), traslado con motivo, fecha y peso (04), ruta (05), conductor y vehículo (06), información adicional (07) y Emitir guía de remisión">

1. **01 Tipo de guía**: **Privado** (tu propio vehículo), **Público** (contratas una empresa de transporte) o **Transportista** (eres la empresa de transporte). Cada uno muestra su serie.
2. **02 Destinatario**: el cliente que recibe. En la guía transportista eliges **Remitente** y **Destinatario**.
3. **03 Productos**: toca **Ver** para revisarlos.
4. **04 Traslado**: el **Motivo de traslado** (Venta por defecto; con *Otros* lo describes), la **Fecha de traslado**, el **Peso total** y el **N° de bultos**.
5. **05 Ruta**: el **Punto de partida** (la dirección de tu establecimiento) y el **Punto de llegada** (las direcciones del cliente). Con **+ Nueva dirección** escribes otra y eliges su distrito; **Guardar y continuar** la deja registrada en el cliente.
6. **06 Conductor y vehículo** (privado): elige el **conductor** y el **vehículo**, o créalos con **+ Nuevo**. En transporte **Público** eliges la empresa **Transportista** con su RUC y registro MTC; el conductor y el vehículo los declara ella.
7. **07 Información adicional** (opcional): **Observaciones** y **Documentos relacionados**, como la factura de la venta.

Toca **Emitir guía de remisión**. Si falta algo, el botón queda gris y debajo dice qué falta, por ejemplo *"Indica el peso total."* o *"Indica el punto de llegada."*.

:::tip Desde una boleta o factura
En **Ventas**, desliza el comprobante (o ábrelo) y toca **Guía**. La app llena los productos, el cliente, su dirección y el comprobante como documento relacionado. Solo completa el traslado, el conductor y el vehículo.
:::

## 4. La guía emitida

La app muestra la guía con su estado **Registrado** y los botones **Email**, **Imprimir** y **Compartir**. Toca **Continuar** para volver al listado, donde verás cuándo SUNAT la acepta.

## 5. Si SUNAT no la recibió o no responde

En el listado, toca la guía para abrirla. Según su estado, abajo aparece un botón:

| Estado | Botón | Qué hace |
|---|---|---|
| **Registrado** | **Reenviar** | La guía no llegó a SUNAT. La vuelve a enviar. |
| **Enviado** | **Consultar ticket** | SUNAT la recibió, pero aún no da respuesta. Pregunta el estado final: **Aceptado**, **Observado** o **Rechazado**. |

La app avisa el resultado, cierra la guía y el listado muestra el estado nuevo. Si SUNAT no responde, la guía sigue abierta con el aviso; inténtalo de nuevo en unos minutos.
