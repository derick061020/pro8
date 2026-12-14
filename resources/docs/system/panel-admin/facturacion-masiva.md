---
title: Facturación Masiva
description: "Emite muchas facturas y boletas a la vez, a nombre de tus clientes, subiendo un archivo Excel."
sidebar_position: 8
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-spreadsheet"></i> Facturación Masiva

Con **Facturación Masiva** emites muchas facturas y boletas de una sola vez, llenando un archivo Excel. Cada fila del Excel es un comprobante, y cada comprobante se emite desde la empresa de tu cliente que indiques, como si él mismo lo hubiera hecho.

Por ejemplo, a fin de mes subes un solo archivo con las 40 facturas que Comercial Andina S.A.C. y Ferretería Los Andes S.R.L. deben emitir a sus clientes.

Para entrar, haz clic en **Facturación Masiva** en el menú lateral.

<img class="only-light" src="img/facturacion-masiva-vista-general.png" alt="Pantalla Facturas Masivas con los botones Subir Facturas (1), Exportar Excel (2) y Filtros (3) y el listado de comprobantes emitidos">
<img class="only-dark" src="img/facturacion-masiva-vista-general-dark.png" alt="Pantalla Facturas Masivas con los botones Subir Facturas (1), Exportar Excel (2) y Filtros (3) y el listado de comprobantes emitidos">

1. **Subir Facturas:** Emite los comprobantes de un archivo Excel (ver [Emite los comprobantes](#1-emite-los-comprobantes)).
2. **Exportar Excel:** Descarga el listado en Excel. Si aplicaste filtros, solo descarga lo filtrado.
3. **Filtros:** Busca comprobantes (ver [Busca comprobantes](#4-busca-comprobantes)).

---

## <i class="ti ti-file-upload"></i> 1. Emite los comprobantes

Haz clic en **Subir Facturas**.

<img class="only-light" src="img/facturacion-masiva-subir.png" alt="Modal Subir Facturas Masivas con el botón Descargar Formato Excel (1), el archivo elegido facturas-octubre.xlsx (2) y el botón Procesar Facturas (3)">
<img class="only-dark" src="img/facturacion-masiva-subir-dark.png" alt="Modal Subir Facturas Masivas con el botón Descargar Formato Excel (1), el archivo elegido facturas-octubre.xlsx (2) y el botón Procesar Facturas (3)">

1. Pulsa **Descargar Formato Excel** para bajar la plantilla. Llénala como se explica en [Llena el Excel](#2-llena-el-excel).
2. Pulsa **Seleccionar Archivo Excel** y elige tu archivo `.xlsx`. Verás su nombre en el modal.
3. Pulsa **Procesar Facturas** y espera a que termine. No cierres la ventana mientras dice **Procesando facturas...**.

Al terminar, los comprobantes aparecen en el [listado](#3-revisa-el-listado).

:::warning Advertencia
Antes de emitir, el sistema revisa todo el archivo. Si una sola fila tiene un error, no emite ninguna y te muestra el motivo; por ejemplo, **"Para facturas el receptor debe tener RUC válido de 11 dígitos"**. Corrige esa fila y vuelve a subir el archivo.
:::

:::danger Peligro
Si algunos comprobantes se emitieron y otros no, **no vuelvas a subir el mismo archivo**: los que ya se emitieron se emitirían otra vez, con otro número. Revisa el listado, deja en el Excel solo las filas que faltan y súbelo de nuevo. Un comprobante emitido no se borra desde aquí: para anularlo hay que hacerlo en el sistema de esa empresa.
:::

---

## <i class="ti ti-table"></i> 2. Llena el Excel

Escribe un comprobante por fila, debajo de los títulos. No cambies el orden de las columnas. Si todavía usas un formato antiguo con columnas de detracción, también sirve: el sistema las ignora.

| Columna | Qué escribir | Ejemplo |
|---|---|---|
| **Fecha de emisión** | Obligatoria. | `2026-10-01` |
| **Fecha_vencimiento** | Fecha en que vence el pago. | `2026-10-31` |
| **RUC_emisor** | Obligatorio. RUC de tu cliente que emite el comprobante. Debe estar creado en tu panel. | `20601234567` |
| **Tipo_comprobante** | Obligatorio. `Factura` o `Boleta`. | `Factura` |
| **Serie_comprobante** | Obligatoria. Una serie que exista en la empresa del emisor. | `F001` |
| **RUC_receptor** | Obligatorio. Para facturas, el RUC de 11 dígitos de quien compra; para boletas, su DNI. | `20512345678` |
| **Correo** | Correo de quien compra. | `compras@sanmartin.example` |
| **Moneda** | `PEN` (soles) o `USD` (dólares). Si la dejas vacía, se usa `PEN`. | `PEN` |
| **Forma_pago** | Aparece en la información adicional del comprobante. | `CONTADO` |
| **Observación** | Aparece en la información adicional del comprobante. | `Servicio de octubre` |
| **Orden_compra** | Número de orden de compra, si lo hay. | `OC-2026-118` |
| **Incluye_igv** | `si` si el **Precio** ya incluye el IGV; `no` si hay que sumárselo. | `si` |
| **Item** | Código del producto o servicio. | `SRV01` |
| **Descripcion producto** | Lo que vendes. | `Servicio de mantenimiento` |
| **Cantidad** | | `1` |
| **Unidad_medida** | `UNIDAD` para productos y `SERVICIO` para servicios. | `SERVICIO` |
| **Tipo_Afectación** | `10` gravado con IGV, `20` exonerado o `30` inafecto. | `10` |
| **Precio** | Precio por unidad. | `150` |

El sistema completa solo lo demás:

- **Número:** Toma el siguiente número de la serie en la empresa del emisor; por ejemplo, si el último fue `F001-244`, el nuevo será `F001-245`.
- **Nombre y dirección de quien compra:** Los busca con su RUC o DNI. Si no los encuentra, pone **CLIENTE GENERAL**.
- **Montos:** Calcula el valor sin IGV, el IGV y el total con la **Cantidad**, el **Precio**, **Incluye_igv** y **Tipo_Afectación**.

:::tip Consejo
Escribe las fechas como `año-mes-día` (por ejemplo, `2026-10-01`). Con otros formatos, como `1/10/2026`, el sistema puede confundir el día con el mes.
:::

:::warning Advertencia
Cada fila admite **un solo producto**. Si un comprobante necesita varios productos, emítelo desde el sistema de esa empresa.

La facturación masiva no aplica detracción. Si una venta lleva detracción, emítela desde el sistema de esa empresa.
:::

---

## <i class="ti ti-list"></i> 3. Revisa el listado

<img class="only-light" src="img/facturacion-masiva-listado.png" alt="Tabla de comprobantes masivos con las columnas Emisión, Emisor, Cliente, Número, Estado, T.Gravado, T.IGV, Total y Acciones numeradas del 1 al 9">
<img class="only-dark" src="img/facturacion-masiva-listado-dark.png" alt="Tabla de comprobantes masivos con las columnas Emisión, Emisor, Cliente, Número, Estado, T.Gravado, T.IGV, Total y Acciones numeradas del 1 al 9">

1. **Emisión:** Fecha de emisión.
2. **Emisor:** Tu cliente que emitió el comprobante, con su RUC.
3. **Cliente:** Quien compra, con su RUC o DNI.
4. **Número:** Serie y número, y si es factura o boleta.
5. **Estado:** **Registrado** (se creó en la empresa), **Enviado** (se mandó a SUNAT), **Aceptado** o **Rechazado** (respuesta de SUNAT). **Pendiente** significa que el sistema no recibió un estado claro: revísalo en el sistema de esa empresa.
6. **T.Gravado:** Monto sin IGV; por ejemplo, S/ 127.12.
7. **T.IGV:** El IGV; por ejemplo, S/ 22.88.
8. **Total:** Lo que paga quien compra; por ejemplo, S/ 150.00.
9. **Acciones:** Descarga el **PDF** o el **XML** del comprobante.

:::note Nota
El **Estado** es el que tenía el comprobante al emitirse y no se actualiza después. Si dice **Registrado**, revisa el estado actual en el sistema de esa empresa.
:::

:::warning Advertencia
Los comprobantes que no se pudieron emitir no aparecen en el listado, aunque el mensaje final diga **"Facturas procesadas correctamente"**. Compara cuántas filas tenía tu Excel con cuántos comprobantes nuevos ves.
:::

---

## <i class="ti ti-filter"></i> 4. Busca comprobantes

Haz clic en **Filtros**.

<img class="only-light" src="img/facturacion-masiva-filtros.png" alt="Modal Filtros de Búsqueda con los campos Mes, Fecha Específica, Emisor, Número de Factura y RUC/DNI Receptor numerados del 1 al 5 y el botón Aplicar Filtros (6)">
<img class="only-dark" src="img/facturacion-masiva-filtros-dark.png" alt="Modal Filtros de Búsqueda con los campos Mes, Fecha Específica, Emisor, Número de Factura y RUC/DNI Receptor numerados del 1 al 5 y el botón Aplicar Filtros (6)">

1. **Mes:** Comprobantes emitidos en un mes; por ejemplo, 10/2026.
2. **Fecha Específica:** Comprobantes de un solo día.
3. **Emisor:** RUC o nombre de tu cliente; por ejemplo, `20601234567` o `Andina`.
4. **Número de Factura:** Serie y número, completo o en parte; por ejemplo, `F001-245`.
5. **RUC/DNI Receptor:** RUC o DNI de quien compra.
6. **Aplicar Filtros:** Muestra los resultados. Para volver a ver todo, pulsa **Limpiar**.
