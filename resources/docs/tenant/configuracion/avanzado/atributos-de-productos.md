---
title: Atributos de productos
description: "Crea atributos como Talla o Color con sus valores para registrar las variaciones de un producto, cada una con su propio código, precio y stock."
sidebar_position: 4
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-color-swatch"></i> Atributos de productos

Si vendes un mismo producto en varias tallas o colores, crea esos **atributos** una vez. Luego, en el producto, eliges sus valores y el sistema crea una **variación** por cada combinación (por ejemplo, Polo Azul M), con su propio código, precio y stock.

---

## <i class="ti ti-list-details"></i> 1. Revisa tus atributos

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Avanzado**, elige **Atributos de productos**:

<img class="only-light" src="img/cfg-atributos.png" alt="Atributos de productos con Importar (1), Nueva variable (2), las variables Color (con color: Rojo, Azul, Negro) y Talla (lista: S, M, L, XL) con su interruptor Activo (3), su Tipo (4) y sus Valores (5), y Editar (6)">
<img class="only-dark" src="img/cfg-atributos-dark.png" alt="Atributos de productos con Importar (1), Nueva variable (2), las variables Color (con color: Rojo, Azul, Negro) y Talla (lista: S, M, L, XL) con su interruptor Activo (3), su Tipo (4) y sus Valores (5), y Editar (6)">

1. **Importar:** Carga tus atributos desde un Excel. Pulsa **Descargar formato de ejemplo** para ver las columnas.
2. **Nueva variable:** Crea un atributo (paso 2).
3. **Activo:** Solo los activos se eligen en los productos.
4. **Tipo:** **Lista** o **Con color**.
5. **Valores:** Por ejemplo, **S**, **M**, **L** y **XL**.
6. **Editar:** Cambia el atributo o agrega valores.

---

## <i class="ti ti-plus"></i> 2. Crea un atributo

Pulsa **Nueva variable**:

1. **Nombre de la variable:** Por ejemplo, `Color`. No puede repetirse.
2. **Tipo de valor:** **Lista simple** para valores de texto, como tallas. **Lista con color** para mostrar cada valor con su color.
3. **Valores de la variable:** Escribe un valor y pulsa **Enter** o **+ Agregar**; por ejemplo, `Rojo`, `Azul` y `Negro`. En **Lista con color**, elige el color de cada uno.
4. Pulsa **Guardar variable**.

Un atributo que ya usa algún producto no se puede eliminar: desactívalo con **Activo**.

---

## <i class="ti ti-shirt"></i> 3. Úsalo en un producto

Abre el producto en [Productos](/docs/app/productos/registrar-un-producto), ve a la pestaña **Atributos** y pulsa **Seleccionar atributos**. Elige los valores; por ejemplo, **Talla** M y L, y **Color** Azul y Negro. El sistema crea las variaciones (M Azul, M Negro, L Azul, L Negro), y a cada una le pones su código, precio y stock.

Al vender, las variaciones aparecen en la búsqueda de productos como productos aparte.
