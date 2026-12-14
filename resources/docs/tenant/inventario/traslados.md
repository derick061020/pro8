---
title: Traslados entre almacenes
sidebar_label: Traslados
description: "Mueve varios productos de un almacén a otro en un solo traslado, descarga su PDF para que acompañe a la mercadería y carga traslados desde Excel."
sidebar_position: 3
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-truck-delivery"></i> Traslados entre almacenes

Si tienes más de una sucursal, cada una tiene su almacén. Con un traslado mueves mercadería de un almacén a otro: el stock sale del primero y entra al segundo en el mismo momento.

:::info Antes de empezar
- Necesitas al menos dos sucursales. Cada sucursal que creas en **Sucursales & Series** trae su propio almacén.
- El administrador abre los traslados desde [Movimientos](/docs/app/inventario/movimientos), con el botón **Traslados**. Un usuario que solo tiene permiso de traslados ve la opción **Traslados** en el menú **Inventario**.
:::

:::tip Consejo
Para mover un solo producto, también puedes usar **Trasladar** en su fila de [Movimientos](/docs/app/inventario/movimientos#3-traslada-o-retira-un-producto). Ese traslado también aparece en la lista de traslados.
:::

---

## <i class="ti ti-square-plus"></i> 1. Crea un traslado

Haz clic en **Inventario** y luego en **Movimientos**. Pulsa **Traslados** y elige **Crear Traslado**:

<img class="only-light" src="img/traslado-nuevo.png" alt="Nuevo traslado con Almacén Inicial (1), Almacén Final (2), Motivo de Traslado (3), Producto (4), Cantidad a Trasladar (5), Agregar Producto (6), los productos agregados con su cantidad (7) y Guardar (8)">
<img class="only-dark" src="img/traslado-nuevo-dark.png" alt="Nuevo traslado con Almacén Inicial (1), Almacén Final (2), Motivo de Traslado (3), Producto (4), Cantidad a Trasladar (5), Agregar Producto (6), los productos agregados con su cantidad (7) y Guardar (8)">

1. **Almacén Inicial:** De dónde sale la mercadería; por ejemplo, **Almacén Oficina Principal**.
2. **Almacén Final:** A dónde llega; por ejemplo, **Almacén - Tienda Ate**.
3. **Motivo de Traslado:** Por ejemplo, `Reposición de bebidas para la Tienda Ate`.
4. **Producto:** Escribe parte del nombre; por ejemplo, `Inca Kola`. Al lado ves su **Cantidad Actual** en el almacén inicial. Con **Buscar por código de barras** lo eliges con la lectora.
5. **Cantidad a Trasladar:** Por ejemplo, `24`.
6. **Agregar Producto:** Lo suma a la lista. Repite los pasos 4 a 6 con cada producto.
7. **Lista de productos:** Corrige una cantidad con **−** y **+**, o quita un producto con el tacho.
8. **Guardar:** Registra el traslado y te lleva a la lista de traslados.

Si el producto maneja lotes o series, elige cuáles se trasladan antes de agregarlo.

---

## <i class="ti ti-list-details"></i> 2. Revisa tus traslados

Pulsa **Traslados** y elige **Listar traslados**:

<img class="only-light" src="img/traslado-lista.png" alt="Lista de traslados con Nuevo (1), los almacenes de origen y destino (2), la lupa para ver los productos (3), la cantidad de productos (4) y PDF (5)">
<img class="only-dark" src="img/traslado-lista-dark.png" alt="Lista de traslados con Nuevo (1), los almacenes de origen y destino (2), la lupa para ver los productos (3), la cantidad de productos (4) y PDF (5)">

1. **Nuevo:** Crea otro traslado.
2. **Almacen Inicial** y **Almacen Destino:** De dónde salió y a dónde llegó.
3. **Detalle Productos:** Pulsa la lupa para ver cada producto con su cantidad, y sus series o lotes.
4. **Cantidad Total Productos:** Cuántos productos distintos llevó el traslado, no cuántas unidades.
5. **PDF:** Descarga el documento del traslado para que acompañe a la mercadería.

Un traslado guardado no se puede editar ni anular. Si te equivocaste, haz otro traslado en sentido contrario.

:::warning Advertencia
Este traslado mueve el stock dentro del sistema, pero no es una guía de remisión. Si la mercadería viaja por la vía pública, emite también una [guía de remisión](/docs/app/guias-de-remision/guia-de-remision-remitente) con el motivo **Traslado entre establecimientos de la misma empresa**.
:::

---

## <i class="ti ti-file-spreadsheet"></i> 3. Carga traslados desde Excel

Pulsa **Traslados** y elige **Traslados masivos**.

1. Pulsa **Descargar formato de ejemplo para importar** y llena una fila por producto:

| Columna | Qué escribir |
|---|---|
| **Código interno del producto** | Por ejemplo, `BEB-001`. |
| **Origen** | El código de la sucursal de donde sale; por ejemplo, `0000`. |
| **Destino** | El código de la sucursal a donde llega; por ejemplo, `0002`. |
| **Cantidad** | Por ejemplo, `24`. |

2. Pulsa **Seleccione un archivo (xlsx)**, elige tu Excel y pulsa **Aceptar**.

El código de cada sucursal está en **Configuración y más › Sucursales & Series**.

:::warning Advertencia
Si un código de producto o de sucursal no existe, esa fila no se traslada y el sistema no te avisa. Revisa la lista de traslados al terminar.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Dice "El stock es menor a la cantidad de traslado."**
En el almacén inicial no hay tantas unidades. Mira la **Cantidad Actual** y traslada como máximo esa cantidad.

**No veo el botón Traslados.**
Solo lo ve el administrador con permiso de traslados. Si tu usuario solo tiene ese permiso, entra desde la opción **Traslados** del menú **Inventario**.

**El producto no tenía stock en el otro almacén. ¿Tengo que crearlo ahí?**
No. Al guardar el traslado, el producto aparece en el almacén final con la cantidad trasladada.
