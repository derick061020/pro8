---
title: Guía de remisión remitente
sidebar_label: G.R. Remitente
description: "Emite la guía de remisión que acompaña a tu mercadería: cliente, motivo, puntos de partida y llegada, conductor y vehículo o transportista, productos y envío a SUNAT."
sidebar_position: 1
last_update: 2026-11-09
version: Pro 9 (v9.5)
---

# <i class="ti ti-truck"></i> Guía de remisión remitente

La guía de remisión remitente acompaña a tu mercadería cuando viaja: dice qué llevas, de dónde a dónde, por qué y en qué vehículo. La emites tú, como dueño de la mercadería, y se envía a SUNAT.

:::info Antes de empezar
- Guarda tus credenciales de guías electrónicas: mira [Configura tus guías de remisión electrónicas](/docs/app/informate/credenciales-guia-de-remision). Sin ellas, SUNAT no recibe la guía.
- Registra tu conductor y tu vehículo, o el transportista que contratas: mira [Transportistas, conductores y vehículos](/docs/app/guias-de-remision/transportistas-conductores-y-vehiculos). También puedes crearlos desde la misma guía con **[+ Nuevo]**.
:::

---

## <i class="ti ti-file-plus"></i> 1. Llena los datos de la guía

Haz clic en **Guías de remisión** en el menú lateral y luego en **Crear**, junto a **G.R. Remitente**:

<img class="only-light" src="img/remitente-datos.png" alt="Nueva Guía de Remisión con Serie y fechas (1), Cliente (2), Modo de traslado (3), Motivo de traslado (4), Peso total (5), Número de paquetes (6) y Documento relacionado (7)">
<img class="only-dark" src="img/remitente-datos-dark.png" alt="Nueva Guía de Remisión con Serie y fechas (1), Cliente (2), Modo de traslado (3), Motivo de traslado (4), Peso total (5), Número de paquetes (6) y Documento relacionado (7)">

1. **Serie**, **Fecha de emisión** y **Fecha de traslado:** La serie de guías de tu sucursal, como `TT01`, la fecha de hoy y el día en que sale la mercadería.
2. **Cliente:** A quién le llevas la mercadería; por ejemplo, **Distribuidora El Progreso S.A.C.**
3. **Modo de traslado:** **Transporte privado** si la llevas en tu propio vehículo; **Transporte público** si contratas a una empresa de transportes.
4. **Motivo de traslado:** Por ejemplo, **Venta**, **Compra**, **Traslado entre establecimientos de la misma empresa** o **Devolución**. Si eliges uno poco común, explícalo en **Descripción de motivo de traslado**.
5. **Peso total:** El peso bruto de toda la carga, en kilos (**KGM**); por ejemplo, `125`.
6. **Número de paquetes:** Opcional; por ejemplo, `44` bultos.
7. **Documento relacionado:** Opcional. Agrega la factura u otro documento que respalda el traslado, aunque lo haya emitido otra empresa.

Debajo puedes escribir **Observaciones** y la **Orden de pedido**.

---

## <i class="ti ti-map-pin"></i> 2. Indica de dónde a dónde y cómo viaja

<img class="only-light" src="img/remitente-envio.png" alt="Datos envío con Punto de partida (1) y Punto de llegada (2), y Datos modo de traslado con el conductor (3), el vehículo (4) y Traslados de vehículos de la categoría M1 o L (5)">
<img class="only-dark" src="img/remitente-envio-dark.png" alt="Datos envío con Punto de partida (1) y Punto de llegada (2), y Datos modo de traslado con el conductor (3), el vehículo (4) y Traslados de vehículos de la categoría M1 o L (5)">

1. **Punto de partida:** La dirección de tu sucursal o de tu almacén; por ejemplo, `Av. Argentina 3250, Cercado de Lima`. Con **[+ Nuevo]** registras otra con su **Ubigeo**.
2. **Punto de llegada:** Las direcciones del cliente. Si la que necesitas no está, pulsa **[+ Nuevo]** (aparece cuando eliges al cliente), escribe la **Dirección**, busca el **Ubigeo** escribiendo el distrito y pulsa **Guardar**. Queda guardada para la próxima guía.
3. **Datos del conductor:** Con **Transporte privado**, el conductor es obligatorio. Si tienes uno solo, ya aparece como **Principal**. Puedes agregar hasta tres.
4. **Datos del vehículo:** La placa del vehículo. También es obligatorio con **Transporte privado**.
5. **Traslados de vehículos de la categoría M1 o L:** Márcalo si llevas la mercadería en un auto o una moto. Entonces solo escribes el **Número de placa**, sin conductor.

Con **Transporte público**, en vez del conductor eliges al **transportista** (debe tener RUC). Si SUNAT te pide también sus conductores y vehículos, marca **Registrar vehículos y conductores del transportista**.

---

## <i class="ti ti-package"></i> 3. Agrega los productos y emite

<img class="only-light" src="img/remitente-productos.png" alt="Productos de la guía: Arroz Costeño Extra 5 kg y Aceite Primor 1 L con sus cantidades (1), el buscador de Producto con su cantidad (2), Agregar (3) y Generar (4)">
<img class="only-dark" src="img/remitente-productos-dark.png" alt="Productos de la guía: Arroz Costeño Extra 5 kg y Aceite Primor 1 L con sus cantidades (1), el buscador de Producto con su cantidad (2), Agregar (3) y Generar (4)">

1. **Productos:** Lo que llevas; por ejemplo, 20 **Arroz Costeño Extra 5 kg** y 24 **Aceite Primor 1 L**. Quita uno con el tacho.
2. **Producto** y cantidad: Busca el producto por nombre o código y escribe la cantidad.
3. **Agregar:** Lo suma a la lista. Si el producto maneja lotes o series, primero eliges cuáles van.
4. **Generar:** Registra la guía. Aparece cuando hay al menos un producto.

Al generar, el sistema muestra el número de la guía (por ejemplo, **TT01-1**) y la envía a SUNAT si tienes activado **Envío de guía de remisión automático** en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada). Si no, envíala desde la lista (paso 5).

:::tip Consejo
Si la guía acompaña a una venta, créala desde la factura: en la [lista de comprobantes](/docs/app/ventas/lista-de-boletas-y-facturas), abre el menú de la factura y elige **Guía**. El cliente, el documento relacionado y los productos ya vienen llenos.
:::

---

## <i class="ti ti-list-details"></i> 4. Revisa tus guías

Haz clic en **G.R. Remitente**:

<img class="only-light" src="img/remitente-lista.png" alt="Lista de guías de remisión con Nuevo (1), Generar comprobante desde múltiples guías (2), el Estado de la guía (3), XML y PDF (4) y el menú de acciones con Enviar a Sunat, Editar y Opciones (5)">
<img class="only-dark" src="img/remitente-lista-dark.png" alt="Lista de guías de remisión con Nuevo (1), Generar comprobante desde múltiples guías (2), el Estado de la guía (3), XML y PDF (4) y el menú de acciones con Enviar a Sunat, Editar y Opciones (5)">

1. **Nuevo:** Crea otra guía.
2. **Generar comprobante desde múltiples guías:** Elige un cliente y sus guías aceptadas, y crea una sola factura con todos sus productos.
3. **Estado:**

| Estado | Qué significa |
|---|---|
| **Registrado** | Guardada en el sistema, todavía no llega a SUNAT. |
| **Enviado** | SUNAT la recibió y está validándola. Pulsa **Consultar ticket** para ver la respuesta. |
| **Aceptado** | SUNAT la aceptó. Ya puede acompañar a la mercadería. |
| **Observado** o **Rechazado** | SUNAT encontró un problema. |
| **Anulado** | La anulaste en el sistema. |

Si un envío falló, junto al estado aparece un ícono de advertencia: pasa el mouse sobre él para leer el error.

4. **XML** y **PDF:** Descargan la guía. Cuando está aceptada, también aparece **CDR**, la constancia de SUNAT.
5. **Menú ⋯:**
   - **Enviar a Sunat:** Envía una guía **Registrada**.
   - **Editar:** Corrige la guía mientras no esté aceptada.
   - **Opciones:** Imprime la guía en **A4**, **80MM** o **58MM**, o envíala por correo o WhatsApp.
   - **Generar comprobante:** Crea la factura o boleta de una guía aceptada que aún no tiene comprobante.
   - **Anular:** Solo aparece si la guía descontó stock. Es una anulación interna, no ante SUNAT: el stock vuelve al inventario.

---

## <i class="ti ti-building-warehouse"></i> La guía y tu stock

Por defecto, una guía **no** descuenta stock: la venta o la compra ya lo hicieron. Si emites guías sin factura (por ejemplo, para mover mercadería entre tus sucursales) y quieres que descuenten stock, activa **Descuenta stock** en ese motivo de traslado: haz clic en **Configuración y más**, luego en **Configuraciones Globales**, y en la sección **SUNAT** abre **Tipos de motivos de transferencias**.

Una guía creada desde una factura, una nota de venta o un pedido nunca descuenta stock de nuevo.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Al enviar dice "Error al obtener token".**
Faltan o están mal tus credenciales de guías. Revísalas en [Configura tus guías de remisión electrónicas](/docs/app/informate/credenciales-guia-de-remision).

**No aparece el botón Generar.**
Agrega al menos un producto con **Agregar**.

**Dice "El conductor es requerido" o "El vehículo es requerido".**
Con **Transporte privado** debes elegir un conductor y un vehículo, salvo que marques **Traslados de vehículos de la categoría M1 o L**.

**Dice "El transportista debe tener RUC".**
Con **Transporte público**, el transportista debe estar registrado con RUC. Corrígelo en [Transportistas](/docs/app/guias-de-remision/transportistas-conductores-y-vehiculos#1-registra-un-transportista).

**¿Puedo anular una guía aceptada?**
El sistema no anula guías ante SUNAT. Si te equivocaste, emite una guía nueva con los datos correctos y consulta con tu contador si además debes darla de baja en SUNAT.
