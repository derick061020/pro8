---
title: Registrar un producto
description: "Crea un producto con su precio, stock inicial, almacén, categoría y marca, calcula el precio de venta desde tu costo y activa lotes, series o tributos especiales."
sidebar_position: 1
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-package"></i> Registrar un producto

Registra cada producto que vendes una sola vez. Después lo eliges en tus [boletas y facturas](/docs/app/ventas/emitir-boleta-o-factura), en el [punto de venta](/docs/app/ventas/punto-de-venta) y en tus [compras](/docs/app/compras/registrar-una-compra), y el sistema lleva su stock.

Si tienes muchos productos, cárgalos todos juntos desde Excel: mira [Importar productos](/docs/app/productos/importar-productos).

---

## <i class="ti ti-square-plus"></i> 1. Llena los datos principales

Haz clic en **Productos/Servicios** en el menú lateral, luego en **Productos**, y pulsa **Nuevo**.

<img class="only-light" src="img/producto-nuevo.png" alt="Ventana Nuevo Producto con Código Interno (1), Nombre (2), Precio Unitario con IGV (3), las pestañas (4), Unidad y Tipo de afectación (5), Almacén y Stock Inicial (6), Stock Mínimo (7), Código de barra (8), Categoría y Marca (9) y Guardar (10)">
<img class="only-dark" src="img/producto-nuevo-dark.png" alt="Ventana Nuevo Producto con Código Interno (1), Nombre (2), Precio Unitario con IGV (3), las pestañas (4), Unidad y Tipo de afectación (5), Almacén y Stock Inicial (6), Stock Mínimo (7), Código de barra (8), Categoría y Marca (9) y Guardar (10)">

1. **Código Interno:** El sistema propone uno, como `00048`. Puedes cambiarlo por tu propio código; por ejemplo, `YOG-GLO-DUR`. No puede repetirse.
2. **Nombre:** Cómo sale en tus comprobantes; por ejemplo, `Yogurt Gloria Durazno 1 L`. Es obligatorio.
3. **Precio Unitario (con IGV):** El precio de venta; por ejemplo, `6.50`. Debajo ves cuánto es el valor y cuánto el IGV.
4. **Pestañas:** Empiezas en **General**. Las demás son opcionales (pasos 2 y 3).
5. **Unidad**, **Moneda** y **Tipo de afectación:** Por defecto, **Unidades**, **Soles** y **Gravado - Operación Onerosa**, es decir, con IGV. Si vendes por kilo, elige **Kilos** en **Unidad**. ¿No encuentras tu unidad? Mira el [Listado de unidades](/docs/app/configuracion/sunat/listado-de-unidades).
6. **Almacén** y **Stock Inicial:** Dónde está el producto y cuántas unidades tienes hoy; por ejemplo, `24`. Si no eliges almacén, se usa el de tu sucursal.
7. **Stock Mínimo:** La cantidad a la que quieres reponer; por ejemplo, `6`. En el [Reporte Inventario](/docs/app/inventario/reporte-de-inventario) puedes ver los productos que llegaron a su mínimo.
8. **Código de barra:** El del empaque; por ejemplo, `7751271012345`. Así lo encuentras con la lectora al vender. Si lo dejas vacío, se guarda el código interno como código de barra.
9. **Categoría** y **Marca:** Para ordenar tus productos; por ejemplo, **Lácteos** y **Gloria**. Si la marca no existe, créala con **[+ Nuevo]**. A la izquierda, con **Agregar**, subes las **Imágenes** del producto.
10. **Guardar:** Registra el producto.

En la misma pestaña también puedes:

- Marcar **Impuesto a la Bolsa Plástica**, si es una bolsa que paga ICBPER: mira [Bolsas plásticas (ICBPER)](/docs/app/ventas/casos-especiales/bolsas-plasticas-icbper).
- Escribir un **Nombre secundario**, una **Descripción** o un **Modelo**.
- Marcar **¿Se puede canjear por puntos?** e indicar cuántos puntos necesita el cliente. Mira [Puntos por compras](/docs/app/ventas/casos-especiales/acumular-puntos-por-compras-y-canje).

:::tip Consejo
Con **Personalizar barra** eliges qué campos quieres arriba, junto al nombre y el precio. Así llenas lo que más usas sin cambiar de pestaña.
:::

---

## <i class="ti ti-shopping-cart"></i> 2. Calcula el precio desde tu costo

Abre la pestaña **Compra**:

<img class="only-light" src="img/producto-compra.png" alt="Pestaña Compra del nuevo producto con el Precio Unitario de compra con IGV (1), Aplica ganancia (2) y el Porcentaje de ganancia (3); arriba el precio de venta calculado (4)">
<img class="only-dark" src="img/producto-compra-dark.png" alt="Pestaña Compra del nuevo producto con el Precio Unitario de compra con IGV (1), Aplica ganancia (2) y el Porcentaje de ganancia (3); arriba el precio de venta calculado (4)">

1. **Precio Unitario (con IGV):** Cuánto te cuesta; por ejemplo, `5.20`. Es el precio que se propone al [registrar una compra](/docs/app/compras/registrar-una-compra).
2. **Aplica ganancia:** Márcalo para que el sistema calcule el precio de venta.
3. **Porcentaje de ganancia (%):** Por ejemplo, `25`.
4. **Precio de venta:** Se calcula solo: S/ 5.20 + 25 % = **S/ 6.50**.

---

## <i class="ti ti-adjustments"></i> 3. Revisa las otras pestañas

| Pestaña | Para qué |
|---|---|
| **Almacenes** | Un precio de venta distinto en cada almacén. |
| **Presentaciones** | Vender por caja, paquete o docena, y tener **Precio 1**, **Precio 2** y **Precio 3**. Mira [Varios precios por producto](/docs/app/ventas/casos-especiales/varios-precios). |
| **Atributos** | Variaciones del producto, como talla o color, cada una con su stock. |
| **Avanzado** | Códigos, lotes, series y tributos (ver abajo). |

<img class="only-light" src="img/producto-avanzado.png" alt="Pestaña Avanzado del nuevo producto con Código Sunat (1), ¿Maneja lotes? y ¿Maneja series? (2), y los tributos Incluye percepción, Incluye ISC y Sujeto a detracción (3)">
<img class="only-dark" src="img/producto-avanzado-dark.png" alt="Pestaña Avanzado del nuevo producto con Código Sunat (1), ¿Maneja lotes? y ¿Maneja series? (2), y los tributos Incluye percepción, Incluye ISC y Sujeto a detracción (3)">

1. **Código Sunat:** El código de producto de SUNAT, de 8 dígitos. Es obligatorio si exportas. Al lado, el **Código de fábrica**.
2. **¿Maneja lotes?** y **¿Maneja series?:**
   - **Lotes:** Para productos con fecha de vencimiento, como medicinas o alimentos. Si hay stock inicial, escribe el **Código de lote** y su **Fecha de vencimiento**.
   - **Series:** Para productos con número de serie, como celulares. Registra una serie por cada unidad del stock inicial. Mira [Series](/docs/app/productos/series).
3. **Tributos:** Marca **Incluye percepción**, **Incluye ISC** o **Sujeto a detracción** solo si tu producto lo requiere. Mira [Detracción](/docs/app/ventas/casos-especiales/detraccion).

:::warning Advertencia
Si no sabes qué **Tipo de afectación** o qué tributo corresponde a un producto, consúltalo con tu contador. Lo que elijas aquí se usa en cada venta.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Dice "Código de lote es requerido" o "Fecha de vencimiento es requerido si lotes esta habilitado".**
Marcaste **¿Maneja lotes?** con stock inicial. Llena el código del lote y su fecha de vencimiento, o deja el stock inicial en `0` y regístralo después con una [compra](/docs/app/compras/registrar-una-compra) o un [ingreso](/docs/app/inventario/movimientos#1-registra-un-ingreso).

**Dice "La cantidad de series registradas son diferentes al stock".**
Con **¿Maneja series?** necesitas una serie por cada unidad. Si el stock inicial es `3`, registra 3 series.

**¿Cómo registro un servicio, como una instalación?**
Usa **Productos/Servicios › Servicios**: un servicio no lleva stock. Mira [Servicios](/docs/app/productos/servicios).
