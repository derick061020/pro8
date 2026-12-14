---
title: Listado de unidades
description: "Dónde ver, activar y crear las unidades de medida de tus productos (kilos, litros, cajas…) y qué hacer si una unidad no aparece al registrar un producto."
sidebar_position: 5
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-ruler"></i> Listado de unidades

Es la lista de **unidades de medida** que puedes elegir en el campo **Unidad** al [registrar un producto](/docs/app/productos/registrar-un-producto): unidades, kilos, litros, cajas, metros y más. Si una unidad no aparece al crear un producto, aquí la activas o la creas.

Para entrar, haz clic en **Configuración y más**, luego en **Configuraciones Globales**, y en la sección **SUNAT** elige **Listado de unidades**.

<img class="only-light" src="img/config-unidades.png" alt="Listado de unidades con el botón Nuevo (1), el filtro de Estado en Activos (2), las columnas Código (3), Activo (4), Descripción y Símbolo, y los botones de Acciones para editar (5)">
<img class="only-dark" src="img/config-unidades-dark.png" alt="Listado de unidades con el botón Nuevo (1), el filtro de Estado en Activos (2), las columnas Código (3), Activo (4), Descripción y Símbolo, y los botones de Acciones para editar (5)">

1. **Nuevo:** Crea una unidad que no está en la lista.
2. **Estado:** Por defecto ves solo las **Activos**. Cámbialo a **Todos** para ver también las inactivas.
3. **Código:** El código de la unidad de medida de SUNAT; por ejemplo, `NIU` para **Unidades** o `KGM` para **Kilos**.
4. **Activo:** Si la unidad aparece al registrar productos. Los productos que ya usan una unidad inactiva no cambian.
5. **Acciones:** Con el lápiz editas la unidad y con el tacho la eliminas (solo el administrador).

:::note Nota
Si no ves **Configuraciones Globales** en el menú, tu usuario no tiene ese permiso. Pídeselo al administrador de tu empresa.
:::

---

## <i class="ti ti-search"></i> Si una unidad no aparece en tu producto

En el campo **Unidad** del producto solo salen las unidades **activas**. Sigue estos pasos:

1. Entra al **Listado de unidades** y cambia el filtro a **Todos**.
2. Busca la unidad. Si está ahí pero apagada, **actívala** con el interruptor **Activo**.
3. Si no existe, [créala](#crea-una-unidad-nueva).
4. Vuelve a abrir el producto: la unidad ya aparece en la lista.

:::tip Consejo
Antes de crear una unidad, revisa con el filtro **Todos** que no exista. Muchas veces ya está, solo que inactiva.
:::

---

## <i class="ti ti-plus"></i> Crea una unidad nueva

Pulsa **Nuevo** y llena la ventana:

<img class="only-light" src="img/config-unidad-nueva.png" alt="Ventana Nueva Unidad con Código (1), Descripción (2), Símbolo (3), el interruptor Activo (4) y Guardar (5)">
<img class="only-dark" src="img/config-unidad-nueva-dark.png" alt="Ventana Nueva Unidad con Código (1), Descripción (2), Símbolo (3), el interruptor Activo (4) y Guardar (5)">

1. **Código:** El código de SUNAT de la unidad; por ejemplo, `SAC`. No se puede cambiar después.
2. **Descripción:** El nombre que verás al elegirla; por ejemplo, `Saco`.
3. **Símbolo:** La abreviatura que sale en los comprobantes; por ejemplo, `sc`.
4. **Activo:** Déjalo en **Si** para usarla de inmediato.
5. **Guardar:** Crea la unidad.

:::warning Advertencia
Usa el **código oficial de SUNAT** de la unidad de medida. Si el código no es el correcto, SUNAT puede rechazar tus comprobantes. Si tienes dudas, consúltalo con tu contador antes de crearla.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No puedo eliminar una unidad.**
Si ya la usan productos o comprobantes, el sistema no la deja eliminar. En su lugar, apágala con el interruptor **Activo**: dejará de aparecer en los productos nuevos.

**¿Dónde vendo un mismo producto por caja y por unidad?**
Eso no se hace con una unidad nueva, sino con las **Presentaciones** del producto. Mira [Varios precios por producto](/docs/app/ventas/casos-especiales/varios-precios).

---

## <i class="ti ti-arrow-right"></i> Sigue con

- [Registrar un producto](/docs/app/productos/registrar-un-producto)
- [Varios precios por producto](/docs/app/ventas/casos-especiales/varios-precios)
