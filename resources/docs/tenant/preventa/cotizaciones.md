---
title: Cotizaciones
description: "Crea una cotización para tu cliente, envíasela por correo o WhatsApp y, cuando la acepte, conviértela en factura, boleta o nota de venta sin volver a escribir los productos."
sidebar_position: 2
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-file-dollar"></i> Cotizaciones

Una **cotización** es la propuesta de precios que le envías a tu cliente antes de venderle. No es un comprobante ni se envía a SUNAT. Cuando el cliente la acepta, la conviertes en factura, boleta o nota de venta con un clic, sin volver a escribir los productos.

---

## <i class="ti ti-file-plus"></i> 1. Crea la cotización

Haz clic en **Preventa** en el menú lateral y, junto a **Cotizaciones**, pulsa **Crear**.

<img class="only-light" src="img/cotizacion-formulario.png" alt="Formulario de cotización con Tiempo de Validez (1), Cliente (2), Condición de pago (3), Agregar Producto (4) y Generar (5)">
<img class="only-dark" src="img/cotizacion-formulario-dark.png" alt="Formulario de cotización con Tiempo de Validez (1), Cliente (2), Condición de pago (3), Agregar Producto (4) y Generar (5)">

1. **Tiempo de Validez:** Hasta cuándo valen tus precios; por ejemplo, `15 días`. Sale impreso en la cotización.
2. **Cliente:** Escribe su nombre o documento. Si es nuevo, regístralo con el ícono de la persona con **+**. Debajo eliges su **Dirección**.
3. **Condición de pago:** **Contado** o **Crédito**. Al lado, la **Moneda**.
4. **Agregar Producto:** Abre la ventana del producto. Escribe el nombre para buscarlo, ajusta la **Cantidad** y el precio, y pulsa **Agregar**. Con la lista de precios (**Precio 1**) eliges qué [precio](/docs/app/ventas/casos-especiales/varios-precios) usar.
5. **Generar:** Registra la cotización.

A la derecha, la pestaña **Abrir Información Adicional** tiene datos opcionales que salen en el PDF: **Vendedor**, **Dirección de envío**, **Tiempo de Entrega**, **Número de cuenta**, **Contacto**, **Teléfono** y **Observación**.

Al generarla, ves la ventana **Cotización registrada**; por ejemplo, `COT-2`. Desde ahí la descargas en **A4**, **A5** o **Tk 80mm**, o se la envías al cliente por correo o WhatsApp.

---

## <i class="ti ti-list"></i> 2. Haz seguimiento y conviértela en venta

Haz clic en **Preventa** y luego en **Cotizaciones**.

<img class="only-light" src="img/cotizacion-lista.png" alt="Lista de cotizaciones con el Estado (1), el botón PDF (2) y el menú de acciones con Generar comprobante (3), Generar nota de venta (4), Enviar cotización (5), Generar contrato (6), Editar (7) y Duplicar (8)">
<img class="only-dark" src="img/cotizacion-lista-dark.png" alt="Lista de cotizaciones con el Estado (1), el botón PDF (2) y el menú de acciones con Generar comprobante (3), Generar nota de venta (4), Enviar cotización (5), Generar contrato (6), Editar (7) y Duplicar (8)">

1. **Estado:** Lleva el control de la respuesta del cliente: **Registrado**, **Aceptado** o **Rechazado**. Lo cambias tú.
2. **PDF:** Descarga la cotización. Con **Pagos** registras lo que el cliente te pague a cuenta.

En el menú **…** de cada cotización:

3. **Generar comprobante:** Abre [Nuevo Comprobante](/docs/app/ventas/emitir-boleta-o-factura) con el cliente y los productos ya cargados. Revisa, cobra y pulsa **Generar**.
4. **Generar nota de venta:** La convierte en [nota de venta](/docs/app/ventas/notas-de-venta).
5. **Enviar cotización:** Se la envía al cliente.
6. **Generar contrato:** Crea un [contrato](/docs/app/preventa/contratos) a partir de la cotización.
7. **Editar:** Cambia la cotización. Solo mientras no tenga comprobante.
8. **Duplicar:** Crea una cotización nueva igual; útil para clientes que piden lo mismo seguido.

También puedes convertirla en [pedido](/docs/app/preventa/pedidos) con **Generar Pedido**, crear una **Guía** de remisión o **Anular** la cotización.

:::note Nota
Una cotización se convierte en venta **una sola vez**: cuando ya tiene un comprobante o una nota de venta, desaparecen **Generar comprobante** y **Generar nota de venta**. Si tiene un comprobante, tampoco se puede **Editar** ni **Anular**. Para ver qué comprobante salió de cada cotización, activa la columna **Comprobantes** en **Mostrar columnas**.
:::

---

## <i class="ti ti-user-check"></i> Si eres vendedor

Por defecto, solo el administrador puede convertir cotizaciones en comprobantes o pedidos. Para que los vendedores también puedan, el administrador debe activar en [Configuración avanzada › pestaña Visual](/docs/app/configuracion/empresa/configuracion-avanzada#permisos-de-los-vendedores):

- **Cotización → Comprobante**, para comprobantes.
- **Cotización → Pedido**, para pedidos.

Los dos están dentro de **Los vendedores pueden convertir**.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No veo Generar comprobante en el menú.**
La cotización ya tiene un comprobante o una nota de venta, está anulada, o eres vendedor y no tienes el permiso (ver arriba).

**¿La cotización descuenta stock?**
No. El stock se descuenta cuando la conviertes en comprobante o nota de venta.

**¿Cambiar el Estado a Aceptado genera la venta?**
No. El estado es solo para tu control. La venta se genera con **Generar comprobante** o **Generar nota de venta**.
