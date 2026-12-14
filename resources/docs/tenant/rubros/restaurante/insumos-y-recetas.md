---
title: Insumos y recetas
description: "Registra los insumos de tu cocina con su costo, merma y stock mínimo, arma la receta de cada plato para conocer su costo y súmales stock con tus compras."
sidebar_position: 4
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-carrot"></i> Insumos y recetas

Los **insumos** son los ingredientes de tu cocina: carne, papa, arroz, limón. Con la **receta** de cada plato, el sistema calcula cuánto te cuesta prepararlo y cuántas porciones puedes servir con lo que tienes.

---

## <i class="ti ti-list-details"></i> 1. Revisa tus insumos

Haz clic en **Restaurante** en el menú lateral y luego en **Insumos**:

<img class="only-light" src="img/rest-insumos.png" alt="Gestión de Insumos con Nuevo e Importar (1), las columnas Costo, Unidad y Merma % (2), Stock y Stock Mínimo (3), el Estado Stock con Stock Bajo en el Limón (4) y Editar (5)">
<img class="only-dark" src="img/rest-insumos-dark.png" alt="Gestión de Insumos con Nuevo e Importar (1), las columnas Costo, Unidad y Merma % (2), Stock y Stock Mínimo (3), el Estado Stock con Stock Bajo en el Limón (4) y Editar (5)">

1. **Nuevo** e **Importar:** Registra un insumo (paso 2) o cárgalos desde Excel.
2. **Costo**, **Unidad** y **Merma %:** Cuánto te cuesta cada unidad y qué porcentaje se pierde al limpiarlo o cortarlo.
3. **Stock** y **Stock Mínimo:** Lo que tienes y el mínimo que quieres tener.
4. **Estado Stock:** **Stock Bajo** cuando el stock baja del mínimo; por ejemplo, el **Limón** con 1.5 kg de un mínimo de 2.
5. **Editar:** Cambia los datos del insumo.

---

## <i class="ti ti-plus"></i> 2. Registra un insumo

Pulsa **Nuevo**:

<img class="only-light" src="img/rest-insumo-nuevo.png" alt="Ventana Nuevo Insumo con Nombre (1), Unidad (2), Costo (3), Merma % (4), Stock (5), Stock Mínimo (6) y Guardar (7)">
<img class="only-dark" src="img/rest-insumo-nuevo-dark.png" alt="Ventana Nuevo Insumo con Nombre (1), Unidad (2), Costo (3), Merma % (4), Stock (5), Stock Mínimo (6) y Guardar (7)">

1. **Nombre:** Por ejemplo, `Ají amarillo`.
2. **Unidad:** Por ejemplo, **Kilos**.
3. **Costo:** El precio de una unidad; por ejemplo, `9.50` por kilo.
4. **Merma %:** Por ejemplo, `10` si de cada kilo pierdes 100 g al limpiarlo.
5. **Stock:** Lo que tienes hoy; por ejemplo, `3`.
6. **Stock Mínimo:** Por ejemplo, `1`.
7. Pulsa **Guardar**. El sistema confirma "Insumo registrado con éxito".

Para cargar muchos insumos, pulsa **Importar**, descarga la plantilla con **Descargar plantilla de ejemplo** y súbela. Con **Actualizar insumos existentes**, los insumos con el mismo nombre se actualizan.

---

## <i class="ti ti-chef-hat"></i> 3. Arma la receta de un plato

En [Productos](/docs/app/rubros/restaurante/tu-carta), abre el plato con **Editar** y ve a la pestaña **Insumos**:

<img class="only-light" src="img/rest-receta.png" alt="Pestaña Insumos del Lomo saltado con Seleccionar Insumo y Cantidad (1), Agregar (2), la receta con la Cantidad y el Costo Unitario de cada insumo (3), Guardar Insumos (4) y el Costo de Producción Total con el Precio Sugerido (5)">
<img class="only-dark" src="img/rest-receta-dark.png" alt="Pestaña Insumos del Lomo saltado con Seleccionar Insumo y Cantidad (1), Agregar (2), la receta con la Cantidad y el Costo Unitario de cada insumo (3), Guardar Insumos (4) y el Costo de Producción Total con el Precio Sugerido (5)">

1. **Seleccionar Insumo** y **Cantidad:** Lo que lleva una porción; por ejemplo, **Lomo fino de res**, `0.2` kilos.
2. **Agregar:** Suma el insumo a la receta. Repite con cada ingrediente.
3. **Receta:** El **Costo Unitario** ya incluye la merma; por ejemplo, el lomo de S/ 38.00 con 10 % de merma cuesta S/ 41.80.
4. **Guardar Insumos:** Guarda la receta. El sistema confirma "Insumos guardados correctamente".
5. **Costo de Producción Total** y **Precio Sugerido (Costo + 20%):** Cuánto te cuesta el plato; por ejemplo, S/ 10.63 el **Lomo saltado**, que vendes a S/ 28.00.

Con la receta, el **Stock General** del plato muestra cuántas porciones alcanzan con tus insumos.

:::note Nota
Para quitar un insumo de la receta, bórralo con su botón y pulsa **Guardar Insumos**. La receta debe quedar con al menos un insumo.
:::

---

## <i class="ti ti-arrows-exchange"></i> 4. Cómo se mueve el stock

| Qué pasa | Efecto en los insumos |
|---|---|
| Registras una [compra](/docs/app/compras/registrar-una-compra) con **Agregar Insumo** | Suma la cantidad comprada menos la merma. Por ejemplo, 10 kg de cebolla con 10 % de merma suman 9 kg. |
| El mozo envía un plato a la comanda en Mozo | Resta lo que dice la receta por cada porción. |
| Anulas la compra | Resta lo que había sumado. |

:::warning Advertencia
- Los insumos bajan cuando el pedido va a la comanda en Mozo, no cuando vendes el plato desde el facturador (punto de venta, boleta o factura).
- El sistema no detiene la comanda si faltan insumos: el stock puede quedar en negativo. Revisa el **Estado Stock** cada día.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Corrijo el stock de un insumo después de contarlo.**
Ábrelo con **Editar**, cambia el **Stock** y pulsa **Actualizar**.

**¿Por qué la compra sumó menos de lo que compré?**
El sistema descuenta la **Merma %** del insumo. Si la merma ya está en el **Costo Unitario** de la receta, revisa que no la estés contando dos veces.
