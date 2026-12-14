---
title: Movimientos de inventario
sidebar_label: Movimientos
description: "Registra ingresos y salidas de mercadería que no vienen de una compra o una venta, traslada un producto a otro almacén, retíralo y revisa el reporte de movimientos."
sidebar_position: 1
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-arrows-exchange"></i> Movimientos de inventario

Tus ventas y compras ya mueven el stock solas. Usa **Movimientos** para todo lo demás: mercadería que llega sin factura, productos que se malogran, un traslado a otro almacén o un retiro.

Haz clic en **Inventario** en el menú lateral y luego en **Movimientos**. Ves cada producto con su almacén y su stock.

<img class="only-light" src="img/mov-lista.png" alt="Pantalla Movimientos con Traslados (1), Imp. Ajuste de stock (2), Reporte (3), Importar (4), Ingreso (5) y Salida (6); en la fila del producto, Trasladar (7), Remover (8) y Ajuste (9)">
<img class="only-dark" src="img/mov-lista-dark.png" alt="Pantalla Movimientos con Traslados (1), Imp. Ajuste de stock (2), Reporte (3), Importar (4), Ingreso (5) y Salida (6); en la fila del producto, Trasladar (7), Remover (8) y Ajuste (9)">

1. **Traslados:** Mueve varios productos a otro almacén. Mira [Traslados](/docs/app/inventario/traslados).
2. **Imp. Ajuste de stock:** Corrige el stock de muchos productos con un Excel. Mira [Ajustar el stock](/docs/app/inventario/ajustar-el-stock#3-ajusta-muchos-productos-con-un-excel).
3. **Reporte:** El reporte de movimientos (paso 4).
4. **Importar:** Carga stock de productos con **Lotes** o **Series** (paso 5).
5. **Ingreso:** Registra mercadería que entra (paso 1).
6. **Salida:** Registra mercadería que sale (paso 2).
7. **Trasladar:** Mueve este producto a otro almacén (paso 3).
8. **Remover:** Retira unidades de este almacén (paso 3).
9. **Ajuste:** Corrige el stock de este producto. Mira [Ajustar el stock](/docs/app/inventario/ajustar-el-stock).

Con **Mostrar filtros** buscas un producto por nombre, código interno o almacén, o ves solo los que tienen stock negativo, en cero o debajo de su stock mínimo.

:::info Antes de empezar
- Los botones de arriba solo los ve el administrador. Un vendedor puede **Trasladar** y hacer **Ajuste** desde cada fila.
- Un producto con variaciones (talla, color) dice **Se gestiona por variación**: su stock se mueve en cada variación.
:::

---

## <i class="ti ti-circle-plus"></i> 1. Registra un ingreso

Pulsa **Ingreso**:

<img class="only-light" src="img/mov-ingreso.png" alt="Ventana Ingreso de producto al almacén con Producto (1), Cantidad (2), Almacén (3), Motivo traslado (4), Fecha registro (5), Comentarios (6) y Aceptar (7)">
<img class="only-dark" src="img/mov-ingreso-dark.png" alt="Ventana Ingreso de producto al almacén con Producto (1), Cantidad (2), Almacén (3), Motivo traslado (4), Fecha registro (5), Comentarios (6) y Aceptar (7)">

1. **Producto:** Escribe parte del nombre o del código; por ejemplo, `Casino`. Con **Buscar por código de barras** lo buscas con la lectora.
2. **Cantidad:** Cuántas unidades entran; por ejemplo, `24`.
3. **Almacén:** A dónde entran.
4. **Motivo traslado:** Por qué entra; por ejemplo, **Compra nacional**, **Inventario inicial** o **Devolución recibida**.
5. **Fecha registro:** Opcional. Si la dejas vacía, queda con la fecha y hora en que lo registras.
6. **Comentarios:** Opcional; por ejemplo, `Pedido de Alicorp; la factura llega la próxima semana`.
7. **Aceptar:** Suma las unidades al stock y lo anota en el [kardex](/docs/app/inventario/reporte-kardex).

Si el producto maneja lotes, también te pide el **Código lote** y su **Fec. Vencimiento**. Si maneja series, pulsa **[✔ Ingresar series]** y registra una serie por unidad.

:::warning Advertencia
Si la mercadería llegó con factura, regístrala como [compra](/docs/app/compras/registrar-una-compra): la compra ya suma el stock. Si además haces un ingreso, el stock se duplica.
:::

---

## <i class="ti ti-circle-minus"></i> 2. Registra una salida

Pulsa **Salida**. Los datos son los mismos que en el ingreso; por ejemplo, **Galleta Casino Menta 6 pq**, **Cantidad** `3`, **Motivo traslado** **Mermas** y el comentario `Paquetes húmedos por una gotera`. Pulsa **Aceptar**.

Otros motivos de salida: **Desmedros**, **Donación**, **Bonificación**, **Publicidad**, **Retiro para entrega a trabajadores**.

No puedes sacar más de lo que hay en el almacén: el sistema dice *"La cantidad no puede ser mayor a la que se tiene en el almacén."*

---

## <i class="ti ti-transfer"></i> 3. Traslada o retira un producto

En la fila del producto:

- **Trasladar:** Escribe la **Cantidad a trasladar**, elige el **Almacén Final** y el **Motivo de Traslado**, y pulsa **Aceptar**. El stock sale del almacén de la fila y entra al otro. Para mover varios productos juntos, usa [Traslados](/docs/app/inventario/traslados).
- **Remover:** Escribe la **Cantidad a retirar** y pulsa **Aceptar**. Las unidades salen con el motivo **Retiro**. Es una salida rápida, sin elegir motivo ni comentario. Solo la ve el administrador.

Si marcas las casillas de la izquierda, aparece **Acciones masivas** con **Trasladar** y **Ajustar stock** para todos los productos marcados.

---

## <i class="ti ti-report"></i> 4. Revisa el reporte de movimientos

Pulsa **Reporte**. Filtra por **Producto**, **Almacén**, **Tipo** (ingreso o salida), **Motivo traslado** y fechas, y pulsa **Buscar**.

Ves cada ingreso y salida hecho desde esta pantalla, con su documento interno (por ejemplo, `AI01-2` para un ingreso o `AS01-1` para una salida), el almacén, el motivo y la cantidad. Descárgalo con **Exportar PDF** o **Exportar Excel**.

Las ventas y compras no salen aquí: para ver todo lo que movió el stock de un producto, usa el [Reporte Kardex](/docs/app/inventario/reporte-kardex).

---

## <i class="ti ti-file-spreadsheet"></i> 5. Importa stock con lotes o series

Si tus productos manejan lotes o series, carga su stock con un Excel: pulsa **Importar** y elige **Lotes** o **Series**.

1. Elige el **Almacén**.
2. Pulsa **Descargar formato de ejemplo para importar** y llena una fila por lote o por serie:

| Opción | Columnas |
|---|---|
| **Lotes** | **Código Interno**, **Código Lote**, **Stock** y **Fec. Vencimiento**; por ejemplo, `YOG-GLO-1L`, `L-2611`, `12` y `05/12/2026`. |
| **Series** | **Código Interno**, **Serie**, **Estado**, **Fecha** y **Activo**; por ejemplo, `CEL-A15` y `R58W40ABC12`. |

3. Pulsa **Seleccione un archivo (xlsx)**, elige tu Excel y pulsa **Procesar**.

Cada fila entra como un ingreso con el motivo **Entrada por importacion masiva (xlsx)**. Solo se cargan los productos que ya tienen activado **¿Maneja lotes?** o **¿Maneja series?** en su [pestaña Avanzado](/docs/app/productos/registrar-un-producto#3-revisa-las-otras-pestanas).

:::warning Advertencia
Si un código interno no existe o el producto no maneja lotes o series, esa fila no se carga, pero el mensaje final no te avisa. Después de importar, revisa el stock en esta pantalla.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No encuentro un producto al registrar un ingreso.**
Solo aparecen productos: los servicios y los packs no llevan stock propio. Un producto con variaciones tampoco aparece: muévelo desde cada variación.

**Registré un ingreso de más. ¿Cómo lo deshago?**
Los movimientos no se anulan. Registra una **Salida** por la misma cantidad, o corrige el stock con un [Ajuste](/docs/app/inventario/ajustar-el-stock).

**Al remover dice "Producto trasladado con éxito".**
Es el mensaje del sistema, pero las unidades sí se retiraron. Compruébalo en el [Reporte Kardex](/docs/app/inventario/reporte-kardex): aparece una salida **Retiro**.
