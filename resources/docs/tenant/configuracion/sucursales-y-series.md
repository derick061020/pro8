---
title: Sucursales y series
description: "Registra tus sucursales con su código de domicilio fiscal y crea las series de facturas, boletas, notas y guías de cada una, con su correlativo."
sidebar_position: 9
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-list-numbers"></i> Sucursales y series

Cada local donde vendes es una **sucursal**: tiene su dirección fiscal, su almacén y sus propias **series** de comprobantes. Por ejemplo, la Oficina Principal emite con la serie **FF01** y la Tienda Ate con la **FF02**.

:::info Antes de empezar
Ten a la mano el **código de domicilio fiscal** de cada local, el de 4 dígitos que figura en tu ficha RUC de SUNAT (por ejemplo, `0002`).
:::

---

## <i class="ti ti-building-store"></i> 1. Revisa tus sucursales

Haz clic en **Configuración y más** en el menú lateral y luego en **Sucursales & Series**:

<img class="only-light" src="img/cfg-sucursales.png" alt="Sucursales con Nuevo (1), las sucursales Oficina Principal y Tienda Ate con su Código (2), el botón Series (3), Editar (4) y Eliminar (5)">
<img class="only-dark" src="img/cfg-sucursales-dark.png" alt="Sucursales con Nuevo (1), las sucursales Oficina Principal y Tienda Ate con su Código (2), el botón Series (3), Editar (4) y Eliminar (5)">

1. **Nuevo:** Registra una sucursal (paso 2).
2. **Código:** El código de domicilio fiscal de SUNAT.
3. **Series:** Abre las series de la sucursal (paso 3).
4. **Editar:** Cambia los datos de la sucursal.
5. **Eliminar:** Borra la sucursal. Solo funciona si no tiene series, comprobantes ni usuarios asignados; si los tiene, el sistema dice "Error al intentar eliminar".

---

## <i class="ti ti-building-plus"></i> 2. Registra una sucursal

Pulsa **Nuevo** y llena la pestaña **Datos de sucursal**:

<img class="only-light" src="img/cfg-sucursal.png" alt="Ventana Editar Sucursal de Tienda Ate con Descripción (1), Código Domicilio Fiscal 0002 (2), Departamento, Provincia y Distrito (3), Dirección Fiscal (4), Teléfono (5), Cliente por defecto (6), Logo de la sucursal (7), Sujeto al IGV - Ley 31556 (8) y Guardar (9)">
<img class="only-dark" src="img/cfg-sucursal-dark.png" alt="Ventana Editar Sucursal de Tienda Ate con Descripción (1), Código Domicilio Fiscal 0002 (2), Departamento, Provincia y Distrito (3), Dirección Fiscal (4), Teléfono (5), Cliente por defecto (6), Logo de la sucursal (7), Sujeto al IGV - Ley 31556 (8) y Guardar (9)">

1. **Descripción:** El nombre de la sucursal; por ejemplo, `Tienda Ate`. No puede repetirse.
2. **Código Domicilio Fiscal:** El código de SUNAT del local; por ejemplo, `0002`. Tu dirección principal siempre es `0000`. Revísalo bien: después no se puede cambiar, y si no coincide con tu RUC, SUNAT rechaza los comprobantes (mira [Rechazo por código de local anexo](/docs/app/ventas/corregir-o-anular/codigo-de-local-anexo)).
3. **Departamento**, **Provincia** y **Distrito:** La ubicación del local.
4. **Dirección Fiscal:** La dirección que sale en tus comprobantes; por ejemplo, `Av. Nicolás Ayllón 4520, Ate`.
5. **Teléfono:** Solo números y guiones; por ejemplo, `01 356 2210`.
6. **Cliente por defecto:** Opcional. El cliente que aparece ya elegido al emitir en Nuevo Comprobante desde esta sucursal.
7. **Logo de la sucursal:** Opcional. Si lo subes, reemplaza al logo de tu empresa en los comprobantes de esta sucursal. Usa una imagen PNG, JPG o WEBP de hasta 1 MB, de unos 700 × 300 píxeles.
8. **Sujeto al IGV - Ley 31556:** Márcalo solo si el local es un restaurante u hotel acogido a la Ley 31556: sus ventas se calculan con el IGV reducido (10.5 % hasta el 31/12/2026).
9. **Guardar:** El sistema confirma "Establecimiento registrado".

**Dirección Comercial**, **Correo de contacto**, **Dirección web** e **Información adicional** son opcionales. En la pestaña **Dirección secundaria** puedes agregar otras direcciones del local con **Agregar dirección**.

Al guardar, el sistema crea el almacén de la sucursal; por ejemplo, **Almacén - Tienda Ate**. Las series no se crean solas: agrégalas en el paso 3.

:::note Nota
Si tu plan limita la cantidad de sucursales y ya llegaste al tope, el sistema dice "Ha superado el límite permitido para la creación de establecimientos". Pídele a tu proveedor del sistema que amplíe tu plan.
:::

---

## <i class="ti ti-list-numbers"></i> 3. Crea las series de la sucursal

En la sucursal, pulsa **Series** y luego **Nuevo**:

<img class="only-light" src="img/cfg-series.png" alt="Ventana Series de Tienda Ate con los filtros por categoría (1), las series BB02 y NV02 con su Correlativo (2) y Eliminar (3), y la fila nueva con el Tipo de documento Factura electrónica (4), el modo Auto con la serie FF02 (5), la emisión Normal o Contingencia (6), el Correlativo (7) y el botón para guardarla (8)">
<img class="only-dark" src="img/cfg-series-dark.png" alt="Ventana Series de Tienda Ate con los filtros por categoría (1), las series BB02 y NV02 con su Correlativo (2) y Eliminar (3), y la fila nueva con el Tipo de documento Factura electrónica (4), el modo Auto con la serie FF02 (5), la emisión Normal o Contingencia (6), el Correlativo (7) y el botón para guardarla (8)">

1. **Todos**, **Básico**, **Avanzado** e **Interno:** Filtran las series por categoría.
2. **Correlativo:** El número del último comprobante emitido con esa serie.
3. **Eliminar:** Borra la serie. Si ya tiene comprobantes, en su lugar dice **en uso** y no se puede borrar.
4. **Tipo de documento:** Por ejemplo, **FACTURA ELECTRÓNICA**.
5. **Auto** o **Manual:** Con **Auto**, el sistema propone la siguiente serie libre entre todas tus sucursales; por ejemplo, **FF02** si la Oficina Principal ya usa FF01. Con **Manual** la escribes tú (4 caracteres).
6. **Normal** o **Contingencia:** Usa **Normal**. **Contingencia** es para los comprobantes que emitiste en papel cuando no podías emitir electrónicamente; esas series son de 4 dígitos, como `0001`.
7. **Correlativo:** Déjalo en `0` para que el primer comprobante salga con el número 1. Si vienes de otro sistema, escribe el último número que emitiste: si pones `350`, el siguiente sale con el **351**.
8. **✓:** Guarda la serie. El sistema confirma "Serie registrada con éxito".

Crea una serie por cada tipo de comprobante que emite la sucursal:

| Categoría | Tipo de documento | Serie de ejemplo |
|---|---|---|
| Básico | Factura electrónica | FF02 |
| Básico | Boleta de venta electrónica | BB02 |
| Básico | Nota de crédito (de factura / de boleta) | FC02 / BC02 |
| Básico | Nota de débito (de factura / de boleta) | FD02 / BD02 |
| Avanzado | Guía de remisión remitente / transportista | TT02 / VV02 |
| Avanzado | Comprobante de retención / percepción | RR02 / PP02 |
| Avanzado | Liquidación de compra | LL02 |
| Interno | Nota de venta | NV02 |
| Interno | Guía de ingreso / salida / transferencia de almacén | AI02 / AS02 / AT02 |

Las series de factura empiezan con **F** y las de boleta con **B**; la misma serie no puede estar en dos sucursales ("La serie ya ha sido registrada"). Las series ya creadas no se editan: solo cambias su **Correlativo**, y solo mientras no tengan comprobantes.

:::warning Advertencia
- Sin las series internas de almacén (**AI**, **AS**, **AT**), los movimientos y traslados de inventario de esa sucursal muestran "No se encontró una serie para el tipo de documento…" o "No se encontraron series en el establecimiento.".
- El correlativo se guarda al momento, sin botón **Guardar** ni confirmación.
- El interruptor **Dedicado**, arriba a la derecha, activa las series dedicadas por equipo para toda tu empresa, no solo para esta sucursal. Déjalo apagado si no usas cajas con series propias.
:::

---

## <i class="ti ti-arrow-right"></i> Qué sigue

Asigna a cada usuario su sucursal y su serie por defecto: mira [Usuarios y permisos](/docs/app/configuracion/usuarios-y-permisos).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**¿Dónde quedó Numeración de facturación?**
En **Configuraciones Globales**, la opción **Numeración de facturación** ahora abre esta misma pantalla: el número inicial se pone en el **Correlativo** de cada serie.

**Mis series antiguas son F001 y B001. ¿Tengo que cambiarlas?**
No. Siguen funcionando. Las nuevas que crees en modo **Auto** usarán el formato de dos letras y dos números, como **FF02**.

**No puedo eliminar una sucursal.**
Primero elimina sus series sin usar y cambia de sucursal a sus usuarios. Si ya emitió comprobantes, no se puede eliminar.
