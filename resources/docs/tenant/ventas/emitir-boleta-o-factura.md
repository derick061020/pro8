---
title: Emitir una boleta o factura
sidebar_label: Boleta o factura
description: "Emite una factura o boleta electrónica paso a paso: elige el cliente, agrega productos, cobra al contado o a crédito y envíala a tu cliente."
sidebar_position: 1
last_update: 2026-11-24
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-invoice"></i> Emitir una boleta o factura

Usa esta pantalla para emitir una **factura** o una **boleta** electrónica con todos los detalles: cliente, productos, forma de pago y datos adicionales.

¿Vendes rápido en mostrador? Te conviene el **Punto de venta**: mira cómo en el [Manual de usuario](/docs/usuario/emitir-comprobante).

:::note Antes de empezar
- **Abre tu caja.** Sin caja abierta, el sistema no te deja emitir y te lleva a la pantalla de caja con el aviso *"Debe aperturar una caja antes de crear un nuevo comprobante"*. Mira [Abrir caja](/docs/usuario/abrir-caja).
- **Registra tus productos.** Mira [Primeros pasos](/docs/app/empieza-aqui/primeros-pasos#5-registra-tus-productos-y-servicios).
:::

---

## <i class="ti ti-file-plus"></i> 1. Abre un comprobante nuevo

Haz clic en **Ventas** en el menú lateral y, junto a **Boleta/factura**, pulsa **Crear**. También puedes usar el acceso rápido **NC** de la barra superior.

---

## <i class="ti ti-forms"></i> 2. Llena los datos del comprobante

<img class="only-light" src="img/emitir-datos.png" alt="Cabecera de Nuevo Comprobante con Tipo comprobante (1), Serie (2), Cliente (3), Fec. Emisión (4), Moneda (5) e Información adicional (6)">
<img class="only-dark" src="img/emitir-datos-dark.png" alt="Cabecera de Nuevo Comprobante con Tipo comprobante (1), Serie (2), Cliente (3), Fec. Emisión (4), Moneda (5) e Información adicional (6)">

1. **Tipo comprobante:** Elige **FACTURA ELECTRÓNICA** o **BOLETA DE VENTA ELECTRÓNICA**.
2. **Serie:** Se elige sola según el tipo; por ejemplo, `FF01` para facturas y `BB01` para boletas. Si tu sucursal tiene varias series, elige la que corresponda.
3. **Cliente:** Escribe su nombre o su número de documento y elígelo de la lista. La **Dirección** se llena sola.
   - Para una **factura**, el cliente necesita **RUC**.
   - Para una **boleta**, puede tener DNI o ser **Clientes varios**.
   - ¿Es un cliente nuevo? Pulsa el ícono de la persona con **+** para registrarlo sin salir de la pantalla. Con el otro ícono corriges sus datos.
4. **Fec. Emisión:** Es la fecha de hoy. No puedes elegir una fecha futura. La **Fec. Vencimiento** cambia sola si vendes a crédito.
5. **Moneda:** **Soles** o dólares. Si eliges dólares, revisa el **Tipo de cambio**.
6. **Información adicional:** Abre un panel con datos opcionales: **Orden de Compra**, **Observaciones**, **Vendedor**, **Guías** y opciones como **¿Es un pago anticipado?**.

:::warning Advertencia
Para una boleta mayor a S/ 700, el cliente no puede ser **Clientes varios**: el sistema te pide un cliente con DNI registrado.
:::

---

## <i class="ti ti-shopping-cart-plus"></i> 3. Agrega los productos

Pulsa **Agregar producto** (o la tecla **F2**).

<img class="only-light" src="img/emitir-producto.png" alt="Ventana Agregar Producto o Servicio con Producto/Servicio (1), Cantidad (2), Precio Unitario (3) y el botón Agregar (4)">
<img class="only-dark" src="img/emitir-producto-dark.png" alt="Ventana Agregar Producto o Servicio con Producto/Servicio (1), Cantidad (2), Precio Unitario (3) y el botón Agregar (4)">

1. **Producto/Servicio:** Escribe su nombre o código y elígelo; por ejemplo, `Arroz Costeño Extra 5 kg`. Al pasar el cursor sobre un producto ves su stock y su precio. Si tienes lector, marca **Buscar por código de barras**.
2. **Cantidad:** Cuántas unidades vendes.
3. **Precio Unitario:** Se llena con el precio del producto. Puedes cambiarlo para esta venta.
4. **Agregar:** Lo suma al comprobante. La ventana sigue abierta para que agregues otro; pulsa **Cerrar** al terminar.

:::tip Consejo
¿Vendes algo que no está registrado? Marca **Producto manual** y escribe su descripción y su precio. Mira cómo activarlo y usarlo en [Vender un producto que no está registrado](/docs/app/ventas/casos-especiales/producto-manual).
:::

---

## <i class="ti ti-cash"></i> 4. Revisa el total y cobra

<img class="only-light" src="img/emitir-totales.png" alt="Detalle con un producto y su lápiz para editarlo (1), Total a pagar (2), Condición de pago (3), Método de pago (4), Agregar pago (5), Vista Previa (6) y Generar (7)">
<img class="only-dark" src="img/emitir-totales-dark.png" alt="Detalle con un producto y su lápiz para editarlo (1), Total a pagar (2), Condición de pago (3), Método de pago (4), Agregar pago (5), Vista Previa (6) y Generar (7)">

1. **Productos agregados:** Con el lápiz cambias la cantidad o el precio; con el tacho lo quitas.
2. **Total a pagar:** El total con IGV. Arriba ves la **Op. gravada** (el monto sin IGV) y el **IGV**.
3. **Condición de pago:** **Contado** si te pagan ahora, o **Crédito** si te pagan después.
4. **Método de pago:** Cómo te pagan: **Efectivo**, **Tarjeta de crédito**, **Tarjeta de débito**, **Transferencia** o **Yape**. En **Destino** eliges a qué caja o cuenta entra el dinero, y en **Referencia** puedes anotar, por ejemplo, el número de operación.
5. **Agregar pago:** Si te pagan con dos métodos; por ejemplo, S/ 20.00 en efectivo y el resto con Yape.
6. **Vista Previa:** Muestra cómo quedará el comprobante en **A4**, **80MM** o **A5**, antes de emitirlo.
7. **Generar:** Emite el comprobante (atajo: **ALT + G**).

### Si vendes a crédito

Elige **Crédito** en **Condición de pago**:

<img class="only-light" src="img/emitir-credito.png" alt="Condición de pago Crédito con dos cuotas: el plazo en Método de pago (1), la Fecha de cada cuota, la segunda contada desde la primera (2), el Monto (3) y Agregar cuota (4)">
<img class="only-dark" src="img/emitir-credito-dark.png" alt="Condición de pago Crédito con dos cuotas: el plazo en Método de pago (1), la Fecha de cada cuota, la segunda contada desde la primera (2), el Monto (3) y Agregar cuota (4)">

1. **Método de pago:** El plazo; por ejemplo, **A 7 días**.
2. **Fecha:** Cuándo te pagarán. Se calcula sola según el plazo y siempre es posterior a la fecha de emisión.
3. **Monto:** Cuánto te pagarán en esa fecha.
4. **Agregar cuota:** Divide el total en varias cuotas, cada una con su fecha y monto. La cuota nueva propone el día siguiente a la cuota anterior.

Con varias cuotas, el plazo de cada una se cuenta desde la cuota anterior; la primera, desde la emisión. Por ejemplo, con **A 7 días** en las dos cuotas, la primera vence 7 días después de la emisión y la segunda 7 días después de la primera. Si cambias la fecha de emisión o una cuota, o quitas una, las siguientes se recalculan. Cada cuota tiene que vencer después de la anterior, y la fecha de vencimiento del comprobante es la de la última cuota.

Lo que te deben aparece después en [Cuentas por cobrar](/docs/app/finanzas/cuentas-por-cobrar).

---

## <i class="ti ti-circle-check"></i> 5. Genera el comprobante

Pulsa **Generar**. El sistema emite el comprobante, lo envía a SUNAT y te muestra el resultado:

<img class="only-light" src="img/emitir-resultado.png" alt="Ventana Comprobante Generado con el mensaje de aceptación (1), los formatos A4, 80MM y A5 (2), el envío por correo (3) y por WhatsApp (4), Ir al listado (5) y Nuevo comprobante (6)">
<img class="only-dark" src="img/emitir-resultado-dark.png" alt="Ventana Comprobante Generado con el mensaje de aceptación (1), los formatos A4, 80MM y A5 (2), el envío por correo (3) y por WhatsApp (4), Ir al listado (5) y Nuevo comprobante (6)">

1. **Resultado:** Por ejemplo, *"La Factura numero FF01-219, ha sido aceptada"*.
2. **A4**, **80MM** o **A5:** Descarga el PDF para imprimirlo. **80MM** es el tamaño de ticketera.
3. **Correo:** Escribe el correo del cliente y pulsa **Enviar**.
4. **WhatsApp:** Escribe su celular y pulsa **Enviar**.
5. **Ir al listado:** Abre la lista de tus boletas y facturas.
6. **Nuevo comprobante:** Empieza otra venta.

---

## <i class="ti ti-arrow-forward"></i> Qué pasa después

- El comprobante aparece en **Ventas › Boleta/factura**, con su estado en SUNAT.
- Si cobraste al contado, el dinero entra a tu caja. Si fue a crédito, la deuda queda en [Cuentas por cobrar](/docs/app/finanzas/cuentas-por-cobrar).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Al pulsar Crear, me lleva a la pantalla de caja. ¿Por qué?**
Porque no tienes una caja abierta. Ábrela y vuelve a intentarlo. Mira [Abrir caja](/docs/usuario/abrir-caja).

**No encuentro a mi cliente en la lista.**
Pulsa el ícono de la persona con **+** junto a **Cliente** y regístralo con su RUC o DNI.

**Me equivoqué en un comprobante ya emitido. ¿Lo puedo editar?**
No. Un comprobante aceptado por SUNAT no se modifica: se corrige con una nota de crédito o se anula. Mira [Anular o emitir una nota de crédito](/docs/usuario/anular-o-nota-de-credito).

**¿Sale como prueba o es real?**
Depende del modo del sistema. Si el botón de la barra superior dice **Modo: DEMO**, el comprobante es de prueba. Mira [Tipos de conexión con SUNAT](/docs/app/informate/tipos-de-conexion).

**Sale "El precio de venta (…) es menor que el precio de compra (…)".**
Tu empresa tiene activa la opción **No vender por debajo del precio de compra**: no puedes vender un producto más barato de lo que costó. El mensaje te muestra los dos montos; el precio de venta se compara con IGV. Sube el precio. Si de verdad necesitas vender a ese precio, pide al administrador que revise la opción en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#no-vender-por-debajo-del-precio-de-compra).

**Quiero que en el PDF salga la descripción del producto, no solo su nombre.**
Pídele al administrador que active una de estas opciones en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#nombre-del-producto-en-el-pdf), pestaña **PDF**:
- **Usar la descripción como nombre del producto en el PDF:** En el PDF sale la descripción.
- **Usar la descripción y el nombre del producto en el PDF:** Salen la descripción y, debajo, el nombre.

Al agregar el producto, lo verás escrito en el campo **Nombre producto en PDF** (o **Reemplazar nombre**). Puedes cambiarlo para esa venta.
