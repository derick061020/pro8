---
title: Tipos de clientes
description: "Agrupa a tus clientes por tipo, como mayorista o distribuidor, y asigna a cada tipo el precio con que les vendes."
sidebar_position: 2
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-tags"></i> Tipos de clientes

Un **tipo de cliente** agrupa a clientes parecidos, como **Mayorista** o **Distribuidor**. Si al tipo le asignas un precio, cada vez que le vendes a uno de esos clientes el comprobante usa ese precio.

---

## <i class="ti ti-square-plus"></i> Crea un tipo de cliente

Haz clic en **Clientes** en el menú lateral, luego en **Tipos de clientes**, y pulsa **Nuevo**.

<img class="only-light" src="img/tipo-cliente-nuevo.png" alt="Ventana Nuevo tipo de cliente con Nombre (1), Habilitar descripción del cliente con su Descripción (2), Habilitar precio con el precio elegido (3) y Guardar (4)">
<img class="only-dark" src="img/tipo-cliente-nuevo-dark.png" alt="Ventana Nuevo tipo de cliente con Nombre (1), Habilitar descripción del cliente con su Descripción (2), Habilitar precio con el precio elegido (3) y Guardar (4)">

1. **Nombre:** Por ejemplo, `Mayorista`.
2. **Habilitar descripción del cliente:** Actívalo para escribir una **Descripción**; por ejemplo, `Compra por caja, desde 10 unidades`. Según tu plantilla de PDF, aparece en el comprobante junto al tipo de cliente.
3. **Habilitar precio:** Actívalo y, en **Seleccionar Precio**, elige el precio de tus productos para este tipo; por ejemplo, **Precio 2**.
4. **Guardar:** Registra el tipo.

Luego asigna el tipo a cada cliente en la pestaña **Avanzado** de su ficha. Mira [Clientes](/docs/app/clientes/clientes#2-completa-los-datos-avanzados).

:::tip Consejo
Los nombres **Precio 1**, **Precio 2** y **Precio 3** se pueden cambiar por **Público**, **Mayorista** u otros. Mira [Nombres de los precios](/docs/app/configuracion/empresa/configuracion-avanzada#nombres-de-los-precios) y cómo cargar esos precios en [Varios precios por producto](/docs/app/ventas/casos-especiales/varios-precios).
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Elegí a un cliente mayorista y el producto no cambió de precio.**
Revisa que el tipo del cliente tenga **Habilitar precio** activo, y que el producto tenga cargado ese precio.

**¿Puedo asignar el tipo al importar clientes?**
Sí: en la columna **Tipo Cliente** del Excel escribe el nombre de un tipo que ya exista. Mira [Importa clientes desde Excel](/docs/app/clientes/clientes#4-importa-clientes-desde-excel).
