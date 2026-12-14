---
title: Ajustar el stock
description: "Cuenta tu mercadería con la Revisión de inventario, corrige el stock de un producto o de muchos con un Excel y revisa los ajustes que hiciste."
sidebar_position: 2
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-adjustments-check"></i> Ajustar el stock

Cuando cuentas tu mercadería y no coincide con el sistema, ajusta el stock: escribes lo que contaste y el sistema registra la diferencia como un ingreso o una salida en el [kardex](/docs/app/inventario/reporte-kardex).

---

## <i class="ti ti-barcode"></i> 1. Cuenta tu mercadería

La **Revisión de inventario** compara lo que cuentas con lo que dice el sistema, producto por producto. Solo compara: no cambia el stock.

:::info Antes de empezar
Activa la pantalla en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada): en la pestaña **Extra**, tarjeta **Auditoría / Logs del Sistema**, activa **Revisión de inventario**. Desde entonces aparece en el menú **Inventario**.
:::

Haz clic en **Inventario** y luego en **Revisión de inventario**:

<img class="only-light" src="img/revision-inventario.png" alt="Revisión de inventario con Sucursal (1), Categoría (2), Buscar (3), el campo para escanear el código de barras (4), Revisar stock (5), Exportar PDF y Exportar Excel (6), el Stock escaneado (7) y la Diferencia Stock (8)">
<img class="only-dark" src="img/revision-inventario-dark.png" alt="Revisión de inventario con Sucursal (1), Categoría (2), Buscar (3), el campo para escanear el código de barras (4), Revisar stock (5), Exportar PDF y Exportar Excel (6), el Stock escaneado (7) y la Diferencia Stock (8)">

1. **Sucursal:** El almacén que vas a contar.
2. **Categoría:** Opcional. Cuenta por partes; por ejemplo, solo **Lácteos**. Con **Filtrar por variantes** filtras también por **Talla** y **Color**.
3. **Buscar:** Lista los productos con su **Stock sistema**.
4. **Producto:** Escanea el código de barras de cada unidad: cada lectura suma 1 al **Stock escaneado** de ese producto.
5. **Revisar stock:** Calcula la diferencia.
6. **Exportar PDF** y **Exportar Excel:** Descargan la revisión para guardarla o corregirla en Excel.
7. **Stock escaneado:** También puedes escribir aquí lo que contaste; por ejemplo, `87`.
8. **Diferencia Stock:** El stock del sistema menos lo que contaste. `2` quiere decir que faltan 2 unidades. En rojo, que contaste más de lo que dice el sistema.

Con las diferencias a la mano, corrige el stock como se explica en los pasos 2 y 3.

---

## <i class="ti ti-pencil"></i> 2. Ajusta un producto

Haz clic en **Inventario**, luego en **Movimientos**, y pulsa **Ajuste** en la fila del producto:

<img class="only-light" src="img/ajuste-stock.png" alt="Ventana Ajuste de stock con el Stock en el sistema (1), el Stock real que contaste (2) y Aceptar (3)">
<img class="only-dark" src="img/ajuste-stock-dark.png" alt="Ventana Ajuste de stock con el Stock en el sistema (1), el Stock real que contaste (2) y Aceptar (3)">

1. **Stock en el sistema:** Lo que el sistema cree que hay; por ejemplo, `49`.
2. **Stock real:** Lo que contaste; por ejemplo, `47`. No puede ser negativo.
3. **Aceptar:** El stock queda en `47`. En el kardex aparece una salida de 2 con el motivo **Stock Real**.

Para ajustar varios productos a la vez, marca sus casillas, pulsa **Acciones masivas** y elige **Ajustar stock**. Escribe el **Stock real** de cada uno, o uno solo con **Aplicar a todos**, y pulsa **Guardar**.

:::note Nota
Un producto con variaciones se ajusta en cada variación. Con series, marca con **[✔ Seleccionar series]** las series que sí están: deben ser tantas como el stock real.
:::

---

## <i class="ti ti-file-spreadsheet"></i> 3. Ajusta muchos productos con un Excel

Después de un conteo completo, carga todo el stock de una vez. En **Movimientos**, pulsa **Imp. Ajuste de stock**:

<img class="only-light" src="img/ajuste-importar.png" alt="Ventana Importar Ajuste de Stock con Stock masivos para los establecimientos (1), Almacén (2), Seleccione un archivo (3), Descargar formato de ejemplo para importar (4) y Procesar (5)">
<img class="only-dark" src="img/ajuste-importar-dark.png" alt="Ventana Importar Ajuste de Stock con Stock masivos para los establecimientos (1), Almacén (2), Seleccione un archivo (3), Descargar formato de ejemplo para importar (4) y Procesar (5)">

1. **Stock masivos para los establecimientos:** Márcalo si cargas el stock de todas tus sucursales en un solo Excel: el formato trae una columna por sucursal.
2. **Almacén:** El almacén que contaste.
3. **Seleccione un archivo (xlsx):** Elige tu Excel.
4. **Descargar formato de ejemplo para importar:** Un Excel con dos columnas: **Código Interno** y **Stock real**; por ejemplo, `GAL-CAS-6` y `47`.
5. **Procesar:** Ajusta cada producto. El mensaje dice cuántos se importaron, cuántas filas se omitieron porque no cambiaban y qué filas tuvieron problemas; por ejemplo, *"Fila 4 (BEB-099): producto no encontrado."*

:::tip Consejo
Exporta tu [Reporte Inventario](/docs/app/inventario/reporte-de-inventario) a Excel, cuenta con esa lista en la mano y copia los códigos internos con lo que contaste al formato.
:::

---

## <i class="ti ti-report"></i> 4. Revisa tus ajustes

En **Movimientos**, pulsa **Reporte Aj. stock**. Filtra por producto, **Almacén** y fechas, y pulsa **Buscar**.

Ves cada ajuste con su **Stock sistema**, el **Ajuste** y el **Stock real**; por ejemplo, `51`, `-2` y `49`. Descárgalo con **Exportar PDF** o **Exportar Excel**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Importé el Excel y dice "No se encontraron productos para ajustar".**
El stock real de todas las filas es igual al del sistema, o elegiste otro almacén. Revisa el **Almacén** y los códigos internos.

**¿Cuándo uso un ajuste y cuándo una salida?**
Si sabes por qué falta la mercadería (se venció, se malogró, la regalaste), registra una [salida](/docs/app/inventario/movimientos#2-registra-una-salida) con ese motivo. El ajuste es para diferencias que encuentras al contar y no sabes de dónde vienen.

**La Revisión de inventario no aparece en el menú.**
Actívala en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada), como se explica en el paso 1.
