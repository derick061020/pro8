---
title: Vender un producto con varios precios
sidebar_label: Varios precios por producto
description: "Dale varios precios a un producto (por ejemplo, público, mayorista y distribuidor) y elige cuál usar en cada venta, en el punto de venta o en Nuevo Comprobante."
sidebar_position: 7
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-tags"></i> Vender un producto con varios precios

Un producto puede tener **varios precios**, además del principal: por ejemplo, uno para el público, otro para mayoristas y otro para distribuidores. Al vender, eliges cuál usar. El sistema trae tres: **Precio 1**, **Precio 2** y **Precio 3**.

Por ejemplo, la **Coca Cola 1.5 L** de Comercial Andina tiene **Precio 1** S/ 6.50 (público), **Precio 2** S/ 6.00 (mayorista) y **Precio 3** S/ 5.80 (distribuidor).

---

## <i class="ti ti-package"></i> 1. Ponle los precios al producto

Haz clic en **Productos/Servicios**, luego en **Productos**, y edita el producto. Ve a la pestaña **Presentaciones**:

<img class="only-light" src="img/precios-producto.png" alt="Ventana Editar Producto de Coca Cola 1.5 L en la pestaña Presentaciones (1) con la fila de Unidades abierta (2) y sus precios Precio 1 S/ 6.50 (3), Precio 2 S/ 6.00 (4) y Precio 3 S/ 5.80 (5)">
<img class="only-dark" src="img/precios-producto-dark.png" alt="Ventana Editar Producto de Coca Cola 1.5 L en la pestaña Presentaciones (1) con la fila de Unidades abierta (2) y sus precios Precio 1 S/ 6.50 (3), Precio 2 S/ 6.00 (4) y Precio 3 S/ 5.80 (5)">

1. **Presentaciones:** Abre la pestaña. Si no hay ninguna fila, pulsa **Agregar lista de precios**.
2. **Fila de la presentación:** La **Unidad**, su **Descripción** y el **Factor** (cuántas unidades trae). Pulsa la flecha de la izquierda para abrir sus precios.
3. **Precio 1:** Por ejemplo, `6.50`.
4. **Precio 2:** Por ejemplo, `6.00`.
5. **Precio 3:** Por ejemplo, `5.80`.

Pulsa **Guardar**. Verás *"Producto editado con éxito"*.

:::tip Consejo
¿Prefieres que se llamen **Público**, **Mayorista** y **Distribuidor** en vez de Precio 1, 2 y 3? Cámbialos en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#nombres-de-los-precios), pestaña **Visual**, en **Etiquetas de precios personalizadas › Gestionar Etiquetas de Precios**. El cambio se ve en todo el sistema. Con **Añadir Etiqueta** puedes crear más precios.
:::

---

## <i class="ti ti-file-invoice"></i> 2. Elige el precio en Nuevo Comprobante

En [Nuevo Comprobante](/docs/app/ventas/emitir-boleta-o-factura), al agregar un producto con varios precios, la ventana muestra su **Lista de Precios**:

<img class="only-light" src="img/precios-comprobante.png" alt="Ventana Agregar Producto o Servicio con la Lista de Precios de Coca Cola 1.5 L (1), el botón Precio 2 - 6.00 elegido (2) y el Precio Unitario actualizado a 6.00 (3)">
<img class="only-dark" src="img/precios-comprobante-dark.png" alt="Ventana Agregar Producto o Servicio con la Lista de Precios de Coca Cola 1.5 L (1), el botón Precio 2 - 6.00 elegido (2) y el Precio Unitario actualizado a 6.00 (3)">

1. **Lista de Precios:** Los precios del producto.
2. **Botón del precio:** Púlsalo para usarlo; por ejemplo, **Precio 2 - 6.00**.
3. **Precio Unitario:** Cambia al precio elegido.

Pulsa **Agregar**.

---

## <i class="ti ti-device-desktop"></i> 3. Elige el precio en el punto de venta

En el [Punto de venta](/docs/app/ventas/punto-de-venta), el precio se elige para toda la venta, en la barra de arriba:

<img class="only-light" src="img/precios-pos.png" alt="Punto de venta con el selector de precio en Precio 2 (1) y la tarjeta de Coca Cola 1.5 L con el precio S/ 6.00 (2)">
<img class="only-dark" src="img/precios-pos-dark.png" alt="Punto de venta con el selector de precio en Precio 2 (1) y la tarjeta de Coca Cola 1.5 L con el precio S/ 6.00 (2)">

1. **Selector de precio:** Elige **Precio 1**, **Precio 2** o **Precio 3**.
2. **Tarjetas de productos:** Muestran el precio elegido; por ejemplo, la Coca Cola pasa a **S/ 6.00**.

En [Notas de venta](/docs/app/ventas/notas-de-venta) hay el mismo selector, debajo del cliente.

---

## <i class="ti ti-users"></i> Un precio fijo para un tipo de cliente

Si un grupo de clientes siempre compra a un mismo precio (por ejemplo, tus mayoristas), asígnaselo en **Clientes › Tipos de clientes**: edita el tipo, activa **Habilitar precio** y elige el precio en **Seleccionar Precio**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No veo la Lista de Precios al agregar el producto.**
El producto no tiene precios en **Presentaciones**. Revisa el paso 1.

**¿Puedo tener más de tres precios?**
Sí. Crea más etiquetas con **Añadir Etiqueta** en **Gestionar Etiquetas de Precios** (ver el Consejo del paso 1).
