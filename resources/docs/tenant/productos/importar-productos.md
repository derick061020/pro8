---
title: Importar productos
description: "Crea o actualiza muchos productos a la vez con un Excel: precios, stock, listas de precios, variaciones, series, lotes e imágenes."
sidebar_position: 3
last_update: 2026-11-06
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-spreadsheet"></i> Importar productos

Con un solo Excel puedes registrar productos nuevos y, al mismo tiempo, actualizar los que ya tienes: precios, stock, listas de precios, variaciones, series y fotos.

La regla principal: **el código interno decide**. Si el código no existe, el producto se crea. Si ya existe, se actualiza.

---

## <i class="ti ti-upload"></i> Importa en 3 pasos

Haz clic en **Productos/Servicios**, luego en **Productos**, pulsa **Importar** y elige **Productos**.

<img class="only-light" src="img/producto-importar.png" alt="Ventana Importar productos con ¿Qué vas a importar? (1), las Columnas del Excel disponibles (2) y las que trae tu Excel en orden (3), Descargar formato (4), Archivos con el establecimiento de destino (5) y Procesar (6)">
<img class="only-dark" src="img/producto-importar-dark.png" alt="Ventana Importar productos con ¿Qué vas a importar? (1), las Columnas del Excel disponibles (2) y las que trae tu Excel en orden (3), Descargar formato (4), Archivos con el establecimiento de destino (5) y Procesar (6)">

1. **¿Qué vas a importar?:** **Productos** viene marcado. Agrega **Listas de precios** o **Variaciones** si tu Excel también las trae. Cada opción suma sus columnas obligatorias.
2. **Disponibles:** Marca las columnas que trae tu archivo. Si solo vas a cambiar precios, basta el **Código interno** y las columnas de precio.
3. **En tu Excel:** Las columnas en el orden en que deben ir, de la **A** en adelante. Arrastra para reordenarlas o quítalas con la **×**. **Restablecer** vuelve a las columnas de siempre.
4. **Descargar formato:** Descarga un Excel vacío con esas columnas, en ese orden. Si tus productos tienen series, marca antes **Con hoja de series**.
5. **Archivos:** Arrastra tu Excel o haz clic para elegirlo. Puedes subir varios archivos y enviar cada uno a un establecimiento. Si importas stock o precios por establecimiento, elegir el establecimiento es obligatorio.
6. **Procesar:** Importa. Al terminar, cada archivo dice **Procesado** o el error que encontró.

---

## <i class="ti ti-table"></i> Las columnas principales

| Columna | Qué escribir |
|---|---|
| **Descripción** | El nombre del producto; por ejemplo, `Yogurt Gloria Durazno 1 L`. Obligatoria para crear. |
| **Código interno** | Tu código; por ejemplo, `YOG-GLO-DUR`. Si ya existe, el producto se actualiza. |
| **Unidad de medida** | `NIU` para unidades, `KGM` para kilos, `ZZ` para servicios. |
| **Moneda** | `PEN` o `USD`. |
| **Precio de venta unitario** | Por ejemplo, `6.50`. |
| **Tipo de afectación IGV (venta)** | `10` gravado, `20` exonerado, `30` inafecto. |
| **Precio incluye IGV** | `SI` o `NO`. |
| **Precio de compra unitario** | Lo que te cuesta. |
| **Stock** | Producto nuevo: su stock inicial. Producto existente: el stock queda **igual** al del Excel y la diferencia pasa al kardex. |
| **Categoría** y **Marca** | Por su nombre. Si no existen, se crean. |
| **Código de lote** y **Fecha de vencimiento** | El stock de la fila se asigna a ese lote. La fecha es obligatoria al crear un lote. |
| **URL de imagen** | Un enlace a la foto; el sistema la descarga y la asocia al producto. |

Pasa el mouse sobre el ícono **ⓘ** de cada columna para ver un ejemplo.

:::tip Consejo
La forma más segura de actualizar tus productos: [expórtalos a Excel](/docs/app/productos/lista-de-productos#exporta-tus-productos), cambia lo que necesites e impórtalos de nuevo. Las celdas vacías no borran lo que ya está guardado.
:::

---

## <i class="ti ti-tags"></i> Listas de precios, variaciones y series

- **Listas de precios:** Agrega la **Unidad de la presentación** (`NIU`, `CJ`, `BX`), su **Factor** (cuántas unidades trae; por ejemplo, `12` para una caja) y su **Descripción**. Si la presentación no existe, se crea; si existe, se actualizan sus precios. Mira [Varios precios por producto](/docs/app/ventas/casos-especiales/varios-precios).
- **Variaciones:** En la columna **Variaciones** escribe los atributos; por ejemplo, `Talla: S, M, L; Color: Rojo, Azul`. Se crean las combinaciones que falten y se actualizan el precio y el stock de las que existen. Nunca se eliminan.
- **Series:** Con **Con hoja de series**, el formato trae una hoja **Series**: escribe una fila por cada serie. El stock del producto es el total final.
- **Fotos:** Sube también un archivo **.zip** con las fotos de una exportación: se asignan a cada producto por su código interno.

### Un precio por almacén

Si manejas un precio distinto en cada almacén, abre **Otro formato: un precio por almacén en columnas**, pulsa **Descargar formato**, llénalo, elígelo con **Elegir archivo (xlsx)** y pulsa **Procesar**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Importé y se creó un producto repetido.**
El código interno del Excel no coincidía con el del producto existente. Revisa que sea exactamente igual, sin espacios de más.

**Importé el stock y cambió de más.**
Con un producto existente, la columna **Stock** no suma: deja el stock igual al número del Excel. Escribe el stock total, no lo que acaba de llegar.

**Dice "Elija al menos una columna" o "Agregue al menos un archivo".**
Marca las columnas en **Disponibles** y sube tu Excel en **Archivos** antes de pulsar **Procesar**.
