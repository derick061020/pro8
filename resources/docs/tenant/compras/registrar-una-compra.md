---
title: Registrar una compra
description: "Registra la factura o boleta de tu proveedor: el stock sube en el almacén que elijas, puedes actualizar el precio de compra y pagarla al contado o a crédito."
sidebar_position: 1
last_update: 2026-11-13
version: Pro 9 (v9.5)
---

# <i class="ti ti-shopping-bag-plus"></i> Registrar una compra

Cuando tu proveedor te entrega mercadería con su factura o boleta, regístrala en el sistema. Así **sube el stock** de tus productos, queda el gasto para tu contabilidad y sabes cuánto le debes al proveedor.

Por ejemplo, Molinera del Norte te vende 100 bolsas de arroz a S/ 19.50 cada una.

:::note Antes de empezar
- El proveedor debe estar registrado. Si es nuevo, créalo con **[+ Nuevo]** junto al campo **Proveedor** o en [Proveedores](/docs/app/compras/proveedores).
- Para pagar en **Efectivo** necesitas tu caja abierta. Para pagar desde una cuenta bancaria, usa **Transferencia**.
:::

---

## <i class="ti ti-file-invoice"></i> 1. Llena los datos del comprobante

Haz clic en **Compras** y luego en **Crear**, junto a **Listado**.

<img class="only-light" src="img/compra-formulario.png" alt="Formulario Nueva Compra con Tipo comprobante (1), Serie y Número (2), Proveedor (3), Orden de compra (4), ¿Desea agregar pagos a esta compra? (5), Agregar Producto (6), Condición de pago (7), Forma de pago y Desde (8) y Generar (9)">
<img class="only-dark" src="img/compra-formulario-dark.png" alt="Formulario Nueva Compra con Tipo comprobante (1), Serie y Número (2), Proveedor (3), Orden de compra (4), ¿Desea agregar pagos a esta compra? (5), Agregar Producto (6), Condición de pago (7), Forma de pago y Desde (8) y Generar (9)">

1. **Tipo comprobante:** El que te dio el proveedor; por ejemplo, **FACTURA ELECTRÓNICA**.
2. **Serie** y **Número:** Cópialos tal cual del comprobante; por ejemplo, `F001` y `4587`. Al lado van la **Fec. Emisión** y la **Fec. Vencimiento**.
3. **Proveedor:** Escribe su nombre o RUC; por ejemplo, `Molinera del Norte`.
4. **Orden de compra:** Si le pediste la mercadería con una [orden de compra](/docs/app/compras/ordenes-de-compra), elígela aquí.
5. **¿Desea agregar pagos a esta compra?:** Márcala para registrar el pago ahora (paso 3). Si no la marcas, la compra queda por pagar.
6. **Agregar Producto:** Agrega cada producto del comprobante (paso 2).
7. **Condición de pago** y 8. **Forma de pago:** Mira el paso 3.
9. **Generar:** Registra la compra.

---

## <i class="ti ti-package-import"></i> 2. Agrega los productos

Pulsa **Agregar Producto**:

<img class="only-light" src="img/compra-producto.png" alt="Ventana Agregar Producto o Servicio de la compra con Producto/Servicio (1), Cantidad (2), Precio Unitario (3), Actualizar precio de compra (4), Editar precio de venta (5), Almacén de destino (6) y Agregar (7)">
<img class="only-dark" src="img/compra-producto-dark.png" alt="Ventana Agregar Producto o Servicio de la compra con Producto/Servicio (1), Cantidad (2), Precio Unitario (3), Actualizar precio de compra (4), Editar precio de venta (5), Almacén de destino (6) y Agregar (7)">

1. **Producto/Servicio:** Búscalo por nombre o código. Si es nuevo, créalo con el **+**.
2. **Cantidad:** Cuántas unidades recibiste; por ejemplo, `100`.
3. **Precio Unitario:** El precio de cada unidad **con IGV**, tal como figura en el comprobante; por ejemplo, `19.50`. Viene lleno con el último precio de compra.
4. **Actualizar precio de compra:** Guarda este precio como nuevo precio de compra del producto.
5. **Editar precio de venta:** Aprovecha para cambiar también el precio de venta. Aparece un campo **Precio de venta**.
6. **Almacén de destino:** El almacén donde entra la mercadería. Ahí sube el stock.
7. **Agregar:** Agrega el producto. La ventana sigue abierta para que agregues el siguiente; ciérrala con **Cerrar** al terminar.

:::tip Consejo
Si el producto vence, marca **Asignar Fecha de vencimiento** y escribe la fecha. No aplica a productos que manejan lotes.
:::

:::tip ¿Quieres ver el costo ponderado?
Activa **Mostrar costo ponderado** en [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada), pestaña **Compras**. Al elegir un producto aparece su **Costo Ponderado**: el costo promedio de lo que tienes en stock. Te sirve para comparar con el precio de esta compra.
:::

---

## <i class="ti ti-cash"></i> 3. Registra el pago

Con **¿Desea agregar pagos a esta compra?** marcada, abajo aparece la **Condición de pago**:

- **Contado:** Indica la **Forma de pago**, de dónde sale el dinero (**Desde**) y el **Monto**. Por ejemplo, **Transferencia** desde **BCP Cuenta corriente**. Con **+ Agregar pago** divides el pago; por ejemplo, una parte en efectivo y otra por transferencia.
- **Crédito:** Indica las cuotas con su **Fecha** y **Monto**. La deuda aparece en [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar).

:::note Nota
En **Desde** solo aparecen las cajas abiertas y las cuentas habilitadas para pagar. Si pagas en **Efectivo** y la lista está vacía, abre tu caja primero.
:::

Pulsa **Generar**. Verás *"Compra registrada: F001-4587"* y podrás descargarla en **A4** o **Ticket 80mm**.

---

## <i class="ti ti-check"></i> Qué pasa después

- **El stock sube** en el almacén de destino. Lo ves en el [kardex](/docs/app/inventario/reporte-kardex) del producto.
- **El dinero sale** de la caja o cuenta que elegiste. Si no registraste el pago, la compra queda en [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar).
- La compra aparece en la [lista de compras](/docs/app/compras/lista-de-compras), donde puedes pagarla, editarla o anularla.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No encuentro al proveedor.**
Créalo con el ícono de la derecha del campo **Proveedor** o en [Proveedores](/docs/app/compras/proveedores).

**¿Para qué es Agregar Insumo?**
Para comprar insumos de cocina si usas el giro **Restaurantes**. Para mercadería normal, usa **Agregar Producto**.
