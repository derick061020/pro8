---
title: Registra tus medicamentos
description: "Registra tus medicamentos con su registro sanitario y su código DIGEMID, y enlázalos con el catálogo de DIGEMID para verlos en Farmacia › Productos."
sidebar_position: 2
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-pill"></i> Registra tus medicamentos

Un medicamento es un producto con dos datos más: su **Registro Sanitario** y su **Código DIGEMID**. Después lo **enlazas** con el catálogo oficial de DIGEMID, que le agrega su nombre oficial y su laboratorio.

:::info Antes de empezar
Activa el giro Farmacia: mira [Activa el giro Farmacia](/docs/app/rubros/farmacia/activa-el-giro-farmacia).
:::

---

## <i class="ti ti-plus"></i> 1. Registra el medicamento

Haz clic en **Farmacia** en el menú lateral, luego en **Productos** y pulsa **Nuevo**. Llénalo como cualquier producto (mira [Registrar un producto](/docs/app/productos/registrar-un-producto)) y, en la pestaña **General**, completa los campos de farmacia:

<img class="only-light" src="img/far-producto.png" alt="Ficha del producto Paracetamol 500 mg x 100 tab con la Línea de producto (1), el Registro Sanitario EN-03271 (2) y el Código DIGEMID 04312 (3)">
<img class="only-dark" src="img/far-producto-dark.png" alt="Ficha del producto Paracetamol 500 mg x 100 tab con la Línea de producto (1), el Registro Sanitario EN-03271 (2) y el Código DIGEMID 04312 (3)">

1. **Línea de producto:** Opcional. Un grupo de productos relacionados; por ejemplo, `Analgésicos`.
2. **Registro Sanitario:** El número de registro sanitario del medicamento; por ejemplo, `EN-03271`.
3. **Código DIGEMID:** El código del producto en el catálogo de DIGEMID; por ejemplo, `04312` para el **Paracetamol 500 mg**.

Pulsa **Guardar**. Desde **Farmacia › Productos**, el sistema pide los dos campos: "Debe haber un codigo DIGEMID" y "Debe haber un Registro Sanitario".

:::tip Consejo
Para que el archivo de precios lleve el precio por caja y por blíster, agrega esas presentaciones en la pestaña **Presentaciones** del producto; por ejemplo, **Caja x 100** a S/ 12.00 y **Blíster x 10** a S/ 1.50.
:::

---

## <i class="ti ti-file-import"></i> 2. Enlázalo con el catálogo de DIGEMID

El medicamento aparece en **Farmacia › Productos** recién cuando lo enlazas con el catálogo de DIGEMID:

1. Descarga el **catálogo de productos farmacéuticos** desde la web de DIGEMID. El enlace **Obtener un ejemplo de catalogo para DIGEMID** te lleva a esa web.
2. Guarda el archivo en formato `.xlsx`.
3. En **Farmacia › Productos**, pulsa **Importar** y luego **DIGEMID**:

<img class="only-light" src="img/far-importar.png" alt="Ventana Selección de productos DIGEMID con Seleccione un archivo (xlsx) (1), Obtener un ejemplo de catalogo para DIGEMID (2) y Procesar (3)">
<img class="only-dark" src="img/far-importar-dark.png" alt="Ventana Selección de productos DIGEMID con Seleccione un archivo (xlsx) (1), Obtener un ejemplo de catalogo para DIGEMID (2) y Procesar (3)">

   1. **Seleccione un archivo (xlsx):** Elige el catálogo.
   2. **Obtener un ejemplo de catalogo para DIGEMID:** Abre la web de DIGEMID para descargar el catálogo.
   3. Pulsa **Procesar**. El sistema confirma "El archivo fue cargado satisfactoriamente".

El sistema busca en el catálogo el **Código DIGEMID** de cada producto tuyo. Si lo encuentra, lo enlaza: le agrega el nombre oficial y el laboratorio y, si el producto no tenía registro sanitario, el del catálogo. Las filas del catálogo que no corresponden a tus productos se ignoran: el catálogo no crea productos.

:::warning Advertencia
- Cada fila del catálogo debe tener sus 11 columnas llenas (código, nombre, concentración, forma farmacéutica, presentación, fracciones, vencimiento y número del registro sanitario, titular y situación). Las filas con alguna celda vacía se saltan sin aviso.
- Al importar, el sistema vuelve a calcular qué medicamentos son **Exportable**: si marcaste alguno a mano, revísalo después.
:::

---

## <i class="ti ti-list-details"></i> 3. Revisa tus medicamentos

<img class="only-light" src="img/far-productos.png" alt="Productos DIGEMID con Exportar, Importar y Nuevo (1), el registro sanitario R.S. y el código DIGEMID (2), el nombre oficial y el Laboratorio del catálogo (3), la casilla Exportable (4) y el precio de venta (5)">
<img class="only-dark" src="img/far-productos-dark.png" alt="Productos DIGEMID con Exportar, Importar y Nuevo (1), el registro sanitario R.S. y el código DIGEMID (2), el nombre oficial y el Laboratorio del catálogo (3), la casilla Exportable (4) y el precio de venta (5)">

1. **Exportar**, **Importar** y **Nuevo.**
2. **R.S.** y **DIGEMID:** El registro sanitario y el código DIGEMID del medicamento.
3. **Nom. DIGEMID** y **Laboratorio:** El nombre oficial y el titular, que vienen del catálogo; por ejemplo, **PARACETAMOL** de **LABORATORIOS ANDINOS S.A.**
4. **Exportable:** **Si** cuando el medicamento va en el archivo de precios (mira [Genera el archivo de precios para DIGEMID](/docs/app/rubros/farmacia/genera-el-archivo-de-precios-para-digemid)).
5. **P.Unitario (Venta):** El precio de venta del producto.

Con **Mostrar filtros** buscas por nombre o por código DIGEMID.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Registré un medicamento y no aparece en Farmacia › Productos.**
Todavía no está enlazado. Importa el catálogo de DIGEMID con su código (paso 2). Mientras tanto lo ves en [Productos/Servicios](/docs/app/productos/lista-de-productos).

**Importé el catálogo y mi medicamento sigue sin aparecer.**
Revisa que el **Código DIGEMID** del producto sea igual al **Cod_Prod** del catálogo, sin espacios, y que esa fila del catálogo tenga todas sus columnas llenas.

**¿Cambia algo al vender?**
No. Vendes los medicamentos como cualquier producto, en el [punto de venta](/docs/app/ventas/punto-de-venta) o con boleta o factura.
