---
title: Configuración avanzada
sidebar_label: Configuración avanzada
description: "Ajusta cómo trabaja el sistema: permisos de los vendedores, descuentos, PDF, punto de venta, envío automático a SUNAT, puntos y más. Cada opción se guarda sola."
sidebar_position: 2
last_update: 2026-11-13
version: Pro 9 (v9.5)
---

# <i class="ti ti-adjustments-alt"></i> Configuración avanzada

En **Configuración avanzada** decides cómo trabaja el sistema: qué pueden hacer tus vendedores, cómo se calculan los descuentos, qué sale en el PDF, cuándo se envían tus comprobantes a SUNAT y mucho más.

Para entrar, haz clic en **Configuración y más**, luego en **Configuraciones Globales**, y en la sección **Empresa** elige **Avanzado**.

---

## <i class="ti ti-pointer"></i> 1. Cómo funciona la pantalla

<img class="only-light" src="img/config-avanzado.png" alt="Configuración avanzada con Buscar configuraciones (1), las pestañas Visual a Extra (2), el interruptor de una opción (3) y el ícono de ayuda (4)">
<img class="only-dark" src="img/config-avanzado-dark.png" alt="Configuración avanzada con Buscar configuraciones (1), las pestañas Visual a Extra (2), el interruptor de una opción (3) y el ícono de ayuda (4)">

1. **Buscar configuraciones:** Escribe una palabra, como `stock` o `descuento`, y verás solo las opciones relacionadas. Es la forma más rápida de encontrar una opción.
2. **Pestañas:** Las opciones están agrupadas por tema (ver [Qué hay en cada pestaña](#2-que-hay-en-cada-pestana)).
3. **Interruptor:** Activa o desactiva la opción. **Se guarda al instante**, no hay botón Guardar: verás el aviso *"Configuración actualizada"*.
4. **Ícono de ayuda:** Pasa el mouse encima para leer qué hace la opción.

---

## <i class="ti ti-layout-list"></i> 2. Qué hay en cada pestaña

Cada pestaña agrupa sus opciones en tarjetas. Si abres la ayuda desde una pestaña, llegas directo a su sección.

### Visual

Todo lo que pueden hacer los vendedores y cómo se ven los productos, los comprobantes y la caja. Tarjetas: **Gestión de vendedores**, **Productos y stock**, **Comprobantes y transacciones**, **Ventas / POS**, **Reportes de caja** e **Interfaz y parámetros generales** (decimales, formato de fecha y nombres de los precios).

Más usadas: [Permisos de los vendedores](#permisos-de-los-vendedores), [No vender por debajo del precio de compra](#no-vender-por-debajo-del-precio-de-compra) y [Nombres de los precios](#nombres-de-los-precios).

### Correo

Tu propia cuenta de correo para enviar los comprobantes a tus clientes. Tarjetas: **Servidor SMTP** y **Credenciales de acceso**. Si no la llenas, el sistema usa su correo predeterminado y todo funciona igual. Guía: [Correo para enviar comprobantes](/docs/app/configuracion/empresa/correo).

### Contable

IGV, detracción, afectación por defecto, moneda, descuentos y cargos, opciones del XML y plazos de envío. Tarjetas: **Impuestos y tributación**, **Tipos de afectación**, **Moneda y precios**, **Descuentos y cargos**, **CPE / Comprobantes electrónicos**, **Plazos de envío** y **Configuración general y sucursales**.

Más usadas: [Descuentos](#descuentos) y [Plazos de envío y anulación](#plazos-de-envio-y-anulacion).

### PDF

Qué sale en el PDF de tus comprobantes. Tarjetas: **Formato de ticket** (58 u 80 mm), **Encabezado y logos**, **Footer / Pie de página**, **Términos y condiciones**, **Información que aparece en el PDF**, **Productos y contenido** y **Comportamiento**.

Más usada: [Nombre del producto en el PDF](#nombre-del-producto-en-el-pdf).

### Compras

IGV, precio, moneda y costo ponderado al registrar una compra.

### POS

Cómo trabaja el punto de venta. Tarjetas: **Configuración general POS**, **Comprobantes por defecto**, **Búsqueda de productos** (por ejemplo, por código de barras), **Precios y descuentos**, **PDF e impresión**, **Ticket de despacho**, **Cliente** y **Agentes de venta**.

### Reportes

Qué reportes convierten sus montos a soles. Tarjeta: **Reportes con conversión a soles**.

### BuhoPrinter

La conexión con el servicio de impresión BuhoPrinter. Guía: [Configura BuhoPrinter](/docs/app/configuracion/buhoprinter).

### Extra

Opciones del sistema en general. Tarjetas: **Envío automático de comprobantes**, **Guías de remisión**, **Pagos y deudas**, **Tareas programadas**, **Validaciones y seguridad**, **Auditoría / Logs del sistema**, **Sistema por puntos**, **Inventario y productos**, **Ayuda y onboarding** y, al final, la **Zona de peligro**.

Más usadas: [Envío automático a SUNAT](#envio-automatico-a-sunat), [Gráficos del Dashboard y Meta del mes](#graficos-del-dashboard-y-meta-del-mes), [Sistema por puntos](#sistema-por-puntos) y [Zona de peligro](#zona-de-peligro).

---

## <i class="ti ti-star"></i> 3. Opciones más usadas

### Permisos de los vendedores

Pestaña **Visual**, tarjeta **Gestión de vendedores**. Todas las opciones de los vendedores están aquí, en tres bloques. No afectan a los administradores.

**Precios**

- **Los vendedores pueden cambiar el precio al vender:** Para todos los vendedores. Si solo quieres dárselo a algunos, déjala apagada y marca **Editar precios de productos** en su [usuario](/docs/app/configuracion/usuarios-y-permisos).
- **Limitar el descuento que dan los vendedores en el POS:** Al activarla, escribe el **Descuento máximo (%)**; por ejemplo, `10`.
- **Los vendedores pueden crear productos mientras venden:** Muestra el botón para crear un producto nuevo en la ventana de agregar productos.

**Comprobantes**

- **Los vendedores solo usan la serie asignada en Usuarios:** El vendedor no puede elegir otra serie en factura, boleta, nota de venta ni guía.
- **Los vendedores pueden convertir:** Un interruptor por cada caso:
  - **Cotización → Comprobante:** Convierte sus [cotizaciones](/docs/app/preventa/cotizaciones) en boletas o facturas.
  - **Cotización → Pedido:** Convierte sus cotizaciones en [pedidos](/docs/app/preventa/pedidos).
  - **Pedido → Comprobante y Oportunidad → Cotización:** Muestra **Generar comprobante** en los pedidos, y **Generar Cotización** y **Generar O. Compra** en las [oportunidades de venta](/docs/app/preventa/oportunidad-de-venta).

**Acceso a información**

- **Cada vendedor ve solo sus clientes asignados:** En la lista de [Clientes](/docs/app/clientes/clientes) y al buscar el cliente de un comprobante.
- **Los vendedores ven el saldo en Finanzas › Balance.**
- **Los vendedores pueden ver los reportes de su caja.**
- **Los vendedores ven el historial de costos en el POS** y **el historial de compras del cliente en el POS.**

### No vender por debajo del precio de compra

Pestaña **Visual**, tarjeta **Productos y stock**: **No vender por debajo del precio de compra**. Si el precio de venta con IGV es menor que el precio de compra del producto, el sistema no deja agregarlo en el POS, la factura, la boleta ni la nota de venta.

:::note Antes eran dos opciones
Antes había otra en la pestaña **Contable**, que solo cubría factura, boleta y nota de venta. Ahora es una sola. Si tenías activa cualquiera de las dos, la nueva quedó activa.
:::

### Nombre del producto en el PDF

Pestaña **PDF**, tarjeta **Productos y Contenido**. Por defecto, en el PDF sale el nombre del producto. Con estas opciones puedes cambiarlo:

- **Usar la descripción como nombre del producto en el PDF:** Sale la descripción del producto en lugar del nombre.
- **Usar la descripción y el nombre del producto en el PDF:** Salen la descripción y, debajo, el nombre. Si activas las dos opciones, gana esta.

Funcionan en factura, boleta, cotización, nota de venta y guía de remisión. Al agregar un producto, el texto aparece en el campo **Nombre producto en PDF** (o **Reemplazar nombre**) y puedes cambiarlo para esa venta.

### Nombres de los precios

Pestaña **Visual**, al final: **Gestionar Etiquetas de Precios** cambia **Precio 1**, **Precio 2** y **Precio 3** por nombres como **Público** o **Mayorista**. Mira [Varios precios por producto](/docs/app/ventas/casos-especiales/varios-precios).

### Descuentos

Pestaña **Contable**, tarjeta **Descuentos y cargos**:

- **Habilitar descuento global** y **Tipo de descuento global:** El descuento sobre el total de la venta.
- **Mostrar sección de Descuentos/Cargos/Atributos por ítem:** Para descontar en cada producto.

Mira cómo se usan en [Descuentos](/docs/app/ventas/casos-especiales/descuentos).

### Plazos de envío y anulación

Pestaña **Contable**, tarjeta **Plazos de envío**:

- **Restringir fecha de comprobante** y **Días de plazo de envío:** Hasta cuántos días atrás puede tener fecha un comprobante. Los días se cuentan desde la fecha de emisión; el valor por defecto es `4`.
- **Restringir envío de comunicación de baja (RA)** y sus días: Hasta cuántos días después puedes [anular una factura](/docs/app/ventas/corregir-o-anular/anular-un-comprobante).

Al regularizar en el [Validador de documentos](/docs/app/reportes/validador-de-documentos#si-el-comprobante-no-existe-en-sunat), los comprobantes que no existen en SUNAT y tienen tantos días como los **Días de plazo de envío**, o más, pasan a **Rechazado**. Si nunca cambiaste los días, son 4. Para verlos o cambiarlos, activa **Restringir fecha de comprobante**.

### Envío automático a SUNAT

Pestaña **Extra**:

<img class="only-light" src="img/config-avanzado-extra.png" alt="Pestaña Extra de Configuración avanzada con Envío de comprobantes automático (1), Enviar boletas y notas asociadas de forma individual (2) y Crontab - Tareas Programadas (3)">
<img class="only-dark" src="img/config-avanzado-extra-dark.png" alt="Pestaña Extra de Configuración avanzada con Envío de comprobantes automático (1), Enviar boletas y notas asociadas de forma individual (2) y Crontab - Tareas Programadas (3)">

1. **Envío de comprobantes automático:** Envía tus facturas a SUNAT apenas las emites. Al lado, **Envío de guía de remisión automático** hace lo mismo con tus guías.
2. **Enviar boletas y notas asociadas (Crédito y Débito) de forma individual:** Envía cada boleta apenas la emites, sin esperar el [resumen diario](/docs/app/comprobantes-pendientes/resumen-diario-de-boletas).
3. **Crontab - Tareas Programadas:** Necesario para que funcionen las [tareas programadas](/docs/app/configuracion/avanzado/tareas-programadas) de envío y consulta a SUNAT.

### Gráficos del Dashboard y Meta del mes

Pestaña **Extra**, tarjeta **Auditoría / Logs del Sistema**. Aunque se llama así, estos interruptores muestran u ocultan los gráficos del [Dashboard](/docs/app/empieza-aqui/dashboard): **Ventas**, **Productos**, **Balance general - compras** y **Clientes**.

Activa **Meta del mes** y escribe el **Monto de la meta (S/)**; por ejemplo, `20000`. El Dashboard te muestra cuánto te falta para llegar.

### Sistema por puntos

Pestaña **Extra**, tarjeta **Sistema por puntos**: cuántos puntos gana el cliente por cada compra y cuánto valen al canjearlos. Mira el detalle en [Puntos por compras y canje](/docs/app/ventas/casos-especiales/acumular-puntos-por-compras-y-canje).

---

## <i class="ti ti-alert-triangle"></i> Zona de peligro

Al final de la pestaña **Extra** están **Eliminar documentos de prueba** y **Eliminar productos**.

:::danger Peligro
Estas acciones borran datos para siempre y no se pueden deshacer. Úsalas solo si estás totalmente seguro y tienes un respaldo.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No encuentro una opción.**
Escríbela en **Buscar configuraciones**. Si aun así no aparece, puede que tu usuario no tenga permiso o que tu plan no incluya ese módulo.

**Cambié una opción y no veo el cambio.**
Vuelve a cargar la página donde la usas.
