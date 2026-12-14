---
title: Tu carta
description: "Elige qué platos y bebidas se ven en Mozo, crea un plato nuevo con su área de preparación, su receta y sus modificadores, importa tu carta desde Excel y comparte tu carta digital por categorías."
sidebar_position: 3
last_update: 2026-11-11
version: Pro 9 (v9.5)
---

# <i class="ti ti-tools-kitchen-2"></i> Tu carta

Tu carta son los productos que tus mozos ven en Mozo: platos, bebidas y combos. Son productos del sistema, con su precio y su categoría, que **publicas** para el restaurante.

---

## <i class="ti ti-list-details"></i> 1. Publica tus platos

Haz clic en **Restaurante** en el menú lateral y luego en **Productos**:

<img class="only-light" src="img/rest-productos.png" alt="Productos del restaurante con Carta digital (1), Importar y Nuevo (2), Mostrar todos los productos (3), el filtro Todos, Visibles, Ocultos o Con insumos (4), la casilla Publicado (5), el Stock General de cada plato (6) y Editar (7)">
<img class="only-dark" src="img/rest-productos-dark.png" alt="Productos del restaurante con Carta digital (1), Importar y Nuevo (2), Mostrar todos los productos (3), el filtro Todos, Visibles, Ocultos o Con insumos (4), la casilla Publicado (5), el Stock General de cada plato (6) y Editar (7)">

1. **Carta digital:** Abre en otra pestaña la carta de tus platos publicados, para compartirla con tus clientes (paso 4).
2. **Importar** y **Nuevo:** Carga tu carta desde Excel (paso 3) o crea un plato (paso 2).
3. **Mostrar todos los productos:** Publica de una vez todos los productos que tienen código interno.
4. **Todos**, **Visibles**, **Ocultos** o **Con insumos:** Filtra la lista. **Con insumos** muestra los platos que tienen receta.
5. **Publicado:** Marca la casilla para que el plato se vea en Mozo y en la carta digital; desmárcala para ocultarlo.
6. **Stock General:** En un plato con receta, cuántas porciones alcanzan con tus insumos; por ejemplo, **36** de **Lomo saltado**. En los demás productos, su stock en almacén. Se ve en rojo cuando no queda nada.
7. **Editar:** Abre el plato para cambiarlo.

:::warning Advertencia
Un plato necesita **Código Interno** para publicarse. Si no lo tiene, el sistema dice "Para habilitar la visibilidad, debe asignar un codigo interno al producto".
:::

---

## <i class="ti ti-plus"></i> 2. Crea un plato

Pulsa **Nuevo**. Arriba escribe el **Código Interno** (por ejemplo, `PLATO-05`), el **Nombre** (`Tallarines verdes con bistec`) y el **Precio Unitario** con IGV (`26`). Luego completa las pestañas:

- **General:** La unidad, la categoría (por ejemplo, **Platos de fondo**) y el **Areas de preparación**: a qué área va la comanda del plato, como **Cocina** o **Bar**. Las áreas se crean en [Impresoras y áreas de preparación](/docs/app/rubros/restaurante/impresoras-y-areas-de-preparacion).
- **Insumos:** La receta del plato. Mira [Insumos y recetas](/docs/app/rubros/restaurante/insumos-y-recetas#3-arma-la-receta-de-un-plato).
- **Modificadores:** Las opciones que el cliente elige, como cremas o término de la carne. Mira [Modificadores](/docs/app/rubros/restaurante/modificadores#3-asigna-los-grupos-a-un-plato).
- **Avanzado:** Los mismos datos avanzados de cualquier producto.

Pulsa **Guardar**. El plato nuevo no se publica solo: marca **Publicado** en la lista.

:::tip Consejo
Las pestañas **Insumos** y **Modificadores** funcionan cuando el plato ya está guardado. Crea el plato, guárdalo y vuelve a abrirlo con **Editar** para armar su receta.
:::

---

## <i class="ti ti-file-spreadsheet"></i> 3. Importa tu carta

Pulsa **Importar**, elige el **Almacén**, descarga el formato con **Descargar formato de ejemplo para importar** y llénalo: nombre, código interno, unidad, moneda, precio, stock, categoría y demás columnas. Súbelo con **Seleccione un archivo (xlsx)** y pulsa **Procesar**.

Los productos importados quedan publicados en Mozo. Si un código interno ya existe, el sistema actualiza ese producto y suma el stock del archivo.

---

## <i class="ti ti-qrcode"></i> 4. Comparte tu carta digital

Tu carta también tiene una **página pública** para que tus clientes la vean desde su celular, como un menú digital: muestra tus categorías y, en cada una, los platos publicados con su precio.

Para abrirla, pulsa **Carta digital** en la lista de productos ([paso 1](#1-publica-tus-platos)), o haz clic en **Restaurante** en el menú lateral, luego en **Pedidos Delivery** y en **Ver carta digital**. La carta se abre en otra pestaña, por ejemplo `https://tuempresa.facturador.pe/lista`: copia esa dirección y compártela con tus clientes. No necesitan iniciar sesión.

<img class="only-light" src="img/rest-carta-digital.png" alt="Carta digital con el logo de la empresa (1), el título La Carta (2), las categorías Bebidas, Platos de fondo y Entradas (3) y cada plato con su precio, por ejemplo Lomo saltado a S/ 28.00 (4)">
<img class="only-dark" src="img/rest-carta-digital-dark.png" alt="Carta digital con el logo de la empresa (1), el título La Carta (2), las categorías Bebidas, Platos de fondo y Entradas (3) y cada plato con su precio, por ejemplo Lomo saltado a S/ 28.00 (4)">

1. **Logo:** El de tu empresa. Si aún no lo subiste, se ve un logo de ejemplo, como en la imagen; súbelo en [Datos de la empresa y logo](/docs/app/configuracion/empresa/datos-de-tu-empresa#1-datos-de-la-empresa-y-logo). Al pulsarlo, el cliente pasa al [menú en línea](/docs/app/rubros/restaurante/pedidos-delivery#1-comparte-tu-menu-en-linea), donde puede pedir.
2. **La Carta:** El título de la página.
3. **Categorías:** Una tarjeta por cada categoría que tenga platos publicados; las demás no aparecen.
4. **Platos:** Los que tienen marcada la casilla **Publicado** ([paso 1](#1-publica-tus-platos)), con su **Precio Unitario** y su moneda; por ejemplo, **Lomo saltado** a S/ 28.00.

Los cambios se ven al instante: si publicas u ocultas un plato o cambias su precio, el cliente lo ve al recargar la página.

:::tip Consejo
Convierte la dirección de tu carta en un código QR e imprímelo para tus mesas o tu vitrina: el cliente lo escanea y ve la carta sin descargar nada.
:::

:::note Nota
La carta digital es solo para ver. Si quieres que el cliente arme su pedido y lo envíe desde el celular, comparte el menú en línea: mira [Comparte tu menú en línea](/docs/app/rubros/restaurante/pedidos-delivery#1-comparte-tu-menu-en-linea).
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Un plato aparece en rojo con stock 0.**
Su receta no alcanza: falta algún insumo. Revisa el stock en [Insumos](/docs/app/rubros/restaurante/insumos-y-recetas).

**Un plato no aparece en la carta digital.**
Revisa que tenga marcada la casilla **Publicado** y una categoría asignada: los platos sin categoría no se muestran.

**¿Puedo vender los mismos productos en la tienda virtual?**
Sí. Publicar en el restaurante y en la [tienda virtual](/docs/app/tienda-virtual/publica-tus-productos) son casillas distintas del mismo producto.
