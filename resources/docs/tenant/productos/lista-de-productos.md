---
title: Lista de productos
description: "Busca tus productos, revisa su stock por almacén, sus últimas ventas y compras, edítalos, duplícalos, inhabilítalos y expórtalos a Excel o a etiquetas."
sidebar_position: 2
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-list-details"></i> Lista de productos

Haz clic en **Productos/Servicios** en el menú lateral y luego en **Productos**.

<img class="only-light" src="img/producto-lista.png" alt="Lista de productos con Exportar (1), Importar (2), Nuevo (3), Historial (4), Stock (5), el precio de venta (6) y el menú de acciones con Ver detalle, Editar, Etiquetas, Duplicar, Ocultar de búsquedas, Inhabilitar y Eliminar (7)">
<img class="only-dark" src="img/producto-lista-dark.png" alt="Lista de productos con Exportar (1), Importar (2), Nuevo (3), Historial (4), Stock (5), el precio de venta (6) y el menú de acciones con Ver detalle, Editar, Etiquetas, Duplicar, Ocultar de búsquedas, Inhabilitar y Eliminar (7)">

1. **Exportar:** Descarga tus productos (ver abajo).
2. **Importar:** Carga o actualiza muchos productos con un Excel. Mira [Importar productos](/docs/app/productos/importar-productos).
3. **Nuevo:** Registra un producto. Mira [Registrar un producto](/docs/app/productos/registrar-un-producto).
4. **Historial:** Sus **Últimas ventas**, sus **Últimas compras** y **Ver stock**. Solo lo ve el administrador.
5. **Stock:** Pulsa la lupa para ver cuánto hay en cada almacén.
6. **P.Unitario (Venta):** El precio de venta. Al lado, **Tiene Igv (Venta)**.
7. **Menú ⋯ de cada producto:**
   - **Ver detalle:** Muestra todos sus datos.
   - **Editar:** Corrige el producto.
   - **Etiquetas:** Imprime etiquetas con su código de barras. El ícono de la derecha descarga solo el código de barras.
   - **Duplicar:** Crea una copia, útil para un producto parecido.
   - **Ocultar de búsquedas:** Deja de salir al buscar productos para vender, sin inhabilitarlo. Lo vuelves a mostrar con **Mostrar en búsquedas**.
   - **Inhabilitar:** Lo marca como inactivo, sin borrar sus ventas. Los productos inactivos se ven en rojo. Lo reactivas con **Habilitar**.
   - **Eliminar:** Lo borra. Si ya está en ventas, compras u otros documentos, no se puede: inhabilítalo.

Con las casillas de la izquierda eliges varios productos y aplicas una acción a todos juntos: **Eliminar**, **Duplicar**, **Inhabilitar** u **Ocultar de búsquedas**.

---

## <i class="ti ti-filter"></i> Busca y ordena

- **Mostrar filtros:** Busca por nombre, código interno, código de barras, marca, categoría o modelo. Además puedes ver solo los productos activos o inactivos, o filtrar por stock: **Stock > 0**, **Stock < 0** o **Stock = 0**.
- **Mostrar columnas:** Agrega o quita columnas de la lista.
- **Agrupado / Separado:** Si tienes productos con variaciones (talla, color), **Agrupado** muestra un solo producto y **Separado** una fila por variación.

---

## <i class="ti ti-download"></i> Exporta tus productos

Pulsa **Exportar** y elige:

| Opción | Qué descargas |
|---|---|
| **Productos** | Tus productos en **Excel (.xlsx)**, que también sirve para volver a [importarlos](/docs/app/productos/importar-productos), o en **WooCommerce (.csv)** para una tienda en WordPress. Puedes exportar todos, solo los activos o solo los inactivos. |
| **Etiquetas Personalizadas PDF** | Etiquetas para pegar en tus productos, de todos o de los que elijas. |
| **TXT para impresoras tiqueteras** | Un archivo para imprimir etiquetas en impresoras de etiquetas, con el código interno, el nombre, la unidad y el precio. |

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Un producto tiene stock negativo.**
Se vendió más de lo que había registrado. Revisa sus movimientos en el [Reporte Kardex](/docs/app/inventario/reporte-kardex) y corrige el stock con una compra o un [ajuste](/docs/app/inventario/ajustar-el-stock).

**No encuentro un producto al vender.**
Puede estar inhabilitado (en rojo) u oculto de búsquedas. Búscalo en esta lista y usa **Habilitar** o **Mostrar en búsquedas**.

**Dice "El producto esta siendo usado por otros registros, no puede eliminar".**
El producto ya tiene ventas, compras u otros movimientos. Usa **Inhabilitar**: deja de aparecer al vender y conservas su historial.

**No veo Exportar, Importar o Nuevo.**
**Exportar** solo lo ve el administrador. Para **Importar** y **Nuevo**, el administrador debe dejar que los vendedores creen productos en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#permisos-de-los-vendedores).
