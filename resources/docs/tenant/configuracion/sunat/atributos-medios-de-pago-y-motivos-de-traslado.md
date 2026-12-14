---
title: Atributos, medios de pago y motivos de traslado
description: "Revisa los catálogos de SUNAT para los atributos de tus productos, los medios de pago de las detracciones y los motivos de traslado de tus guías de remisión."
sidebar_position: 7
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-list-check"></i> Atributos, medios de pago y motivos de traslado

Tres catálogos de SUNAT de la sección **SUNAT** de **Configuraciones Globales**. Vienen listos: solo activas o desactivas lo que usas.

---

## <i class="ti ti-tag"></i> 1. Listado de Atributos

Los **atributos** son datos adicionales del producto que SUNAT pide en algunos rubros; por ejemplo, la placa, la marca o el número de motor de un vehículo.

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **SUNAT**, elige **Listado de Atributos**. Con **Mostrar filtros** buscas por nombre o código y ves los **Activos** o **Desactivados**. Activa o desactiva cada atributo con el interruptor de la columna **Activo**: se guarda al momento.

Vienen activos solo los atributos de vehículos (códigos 5010 a 5036). Los atributos activos aparecen en la ficha del producto y al agregar un producto al comprobante.

---

## <i class="ti ti-coins"></i> 2. Listado de métodos de pago

Es el catálogo de **medios de pago** de SUNAT (por ejemplo, **001** Depósito en cuenta o **003** Transferencia de fondos). Solo se usa en el campo **Método pago - Detracción** al emitir una factura con [detracción](/docs/app/ventas/casos-especiales/detraccion). Desactiva los que nunca usas para acortar esa lista.

No es la lista con la que cobras: esa está en [Métodos de pago](/docs/app/configuracion/ingresos-y-egresos/metodos-de-pago).

---

## <i class="ti ti-truck"></i> 3. Tipos de motivos de transferencias

Abre la pantalla **Tipos de motivos de traslado**, con los motivos que eliges en la [guía de remisión](/docs/app/guias-de-remision/guia-de-remision-remitente); por ejemplo, **Venta**, **Compra** o **Traslado entre establecimientos de la misma empresa**.

Con **Editar** cambias la **Descripción**, si está **Activo** y si **Descuenta stock**. Con **Descuenta stock** en **Si**, la guía de remisión remitente rebaja el stock de los productos, solo cuando no la generaste desde un comprobante, una nota de venta o un pedido (porque esos ya lo rebajaron).

:::note Nota
- La lista no muestra si un motivo está activo: ábrelo con **Editar** para verlo. El motivo **19** viene desactivado.
- Al crear un motivo o un atributo, usa un **Código** que no exista: con un código repetido, el sistema reemplaza el que ya estaba sin avisar.
:::
