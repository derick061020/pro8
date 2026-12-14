---
title: Pedidos
description: "Registra lo que tu cliente te pidió, separa la mercadería del stock y conviértelo en factura, boleta o nota de venta cuando lo entregues."
sidebar_position: 4
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-clipboard-list"></i> Pedidos

Un **pedido** es lo que tu cliente te encargó y todavía no le facturas; por ejemplo, 10 bolsas de arroz que entregarás el viernes. Lo registras ahora y, cuando lo entregues, lo conviertes en factura, boleta o nota de venta sin volver a escribir nada.

:::note Nota
Al registrar el pedido, el sistema **descuenta los productos del stock** del almacén. Así no vendes a otro cliente la mercadería que ya está comprometida. Si anulas el pedido, el stock vuelve.
:::

---

## <i class="ti ti-plus"></i> 1. Registra el pedido

Haz clic en **Preventa**, luego en **Pedidos**, y pulsa **Nuevo**.

<img class="only-light" src="img/pedido-formulario.png" alt="Formulario de pedido con Fec. Entrega (1), Cliente (2), Agregar Producto (3), Pagos referenciales (4) y Generar (5)">
<img class="only-dark" src="img/pedido-formulario-dark.png" alt="Formulario de pedido con Fec. Entrega (1), Cliente (2), Agregar Producto (3), Pagos referenciales (4) y Generar (5)">

1. **Fec. Entrega:** El día que entregarás el pedido. Es opcional.
2. **Cliente:** Escribe su nombre o número de documento; por ejemplo, `20512345678`. Si es nuevo, créalo con el ícono de la derecha.
3. **Agregar Producto:** Elige el producto y la cantidad; por ejemplo, `Arroz Costeño Extra 5 kg` × `10`.
4. **Pagos referenciales:** Si el cliente te adelantó cuánto y cómo pagará, anótalo aquí. Son solo de referencia: **no entran a caja**. Sirven para que el comprobante salga con el pago ya llenado.
5. **Generar:** Registra el pedido.

Con **Abrir Información Adicional**, en el borde derecho, puedes agregar el **Vendedor**, la **Dirección de envío** y una **Observación**.

Al generar, verás *"Pedido registrado: PD-1"*. Desde esa ventana descargas el pedido en **A4**, **A5** o **Ticket**, o lo envías por correo.

---

## <i class="ti ti-file-invoice"></i> 2. Conviértelo en comprobante

Cuando entregues el pedido, en la lista de **Pedidos** abre el menú **⋯** de su fila y elige **Generar comprobante**:

<img class="only-light" src="img/pedido-generar.png" alt="Ventana Generar comprobante del pedido PD-1 con Tipo comprobante (1), Serie (2), Condición de pago (3), Método de pago con el monto del pedido (4) y Generar (5)">
<img class="only-dark" src="img/pedido-generar-dark.png" alt="Ventana Generar comprobante del pedido PD-1 con Tipo comprobante (1), Serie (2), Condición de pago (3), Método de pago con el monto del pedido (4) y Generar (5)">

1. **Tipo comprobante:** **Factura electrónica**, **Boleta de venta electrónica** o **Nota de venta**.
2. **Serie:** Por ejemplo, `FF01`.
3. **Condición de pago:** **Contado**, **Crédito** o **Crédito con cuotas**.
4. **Método de pago:** Viene lleno con los pagos referenciales del pedido. Revisa que sea lo que el cliente pagó.
5. **Generar:** Emite el comprobante.

El comprobante **no vuelve a descontar el stock**: ya se descontó con el pedido. El número del comprobante aparece en la columna **Comprobantes** o **Notas de venta** del pedido.

:::tip Consejo
También puedes hacerlo justo después de registrar el pedido: en la ventana *"Pedido registrado"*, marca **Generar comprobante electrónico**.
:::

---

## <i class="ti ti-list-details"></i> 3. Administra tus pedidos

<img class="only-light" src="img/pedido-lista.png" alt="Lista de pedidos con Nuevo (1), Generar comprobantes (2) y el menú de acciones con Generar comprobante (3), Editar (4), Duplicar (5), Crear Guía (6) y Anular (7)">
<img class="only-dark" src="img/pedido-lista-dark.png" alt="Lista de pedidos con Nuevo (1), Generar comprobantes (2) y el menú de acciones con Generar comprobante (3), Editar (4), Duplicar (5), Crear Guía (6) y Anular (7)">

1. **Nuevo:** Registra otro pedido.
2. **Generar comprobantes:** Convierte varios pedidos a la vez. Cada pedido genera su propio comprobante, **sin pagos**: regístralos después en el comprobante.
3. **Generar comprobante:** Convierte este pedido (paso 2). Desaparece cuando el pedido ya tiene comprobante.
4. **Editar:** Cambia productos, cantidades o datos del pedido.
5. **Duplicar:** Crea un pedido nuevo igual a este. Útil para clientes que piden lo mismo cada semana.
6. **Crear Guía:** Emite la guía de remisión para trasladar la mercadería.
7. **Anular:** Cancela el pedido y devuelve los productos al stock.

Con **Mostrar filtros** buscas por fechas, vendedor o cliente, y con **Mostrar columnas** eliges qué columnas ver. Haz clic en el número del pedido, como **PD-1**, para ver su detalle.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Mis vendedores no ven la opción Generar comprobante.**
El administrador debe activar **Pedido → Comprobante y Oportunidad → Cotización** (dentro de **Los vendedores pueden convertir**) en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada#permisos-de-los-vendedores), pestaña **Visual**.

**¿En qué se diferencia de una cotización?**
La [cotización](/docs/app/preventa/cotizaciones) es una propuesta de precios: no toca el stock. El pedido es una venta acordada: separa la mercadería.

**El stock bajó, pero todavía no entrego el pedido.**
Es lo esperado: el pedido separa la mercadería. Si el cliente cancela, anula el pedido y el stock vuelve.
