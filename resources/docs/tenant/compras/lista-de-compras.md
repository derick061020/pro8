---
title: Lista de compras
description: "Revisa tus compras, paga las que están pendientes, registra la guía del proveedor, importa facturas en XML y anula una compra."
sidebar_position: 2
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-list-details"></i> Lista de compras

En la lista ves todas las compras que registraste, si ya las pagaste y desde qué almacén entraron. Desde aquí también pagas, corriges o anulas una compra.

Haz clic en **Compras** y luego en **Listado**.

<img class="only-light" src="img/compra-lista.png" alt="Lista de compras con Nuevo (1), Importar (2), el Estado de pago (3), el botón Pagos (4) y el menú de acciones con Editar (5), Opciones (6), Guía (7) y Anular (8)">
<img class="only-dark" src="img/compra-lista-dark.png" alt="Lista de compras con Nuevo (1), Importar (2), el Estado de pago (3), el botón Pagos (4) y el menú de acciones con Editar (5), Opciones (6), Guía (7) y Anular (8)">

1. **Nuevo:** [Registra una compra](/docs/app/compras/registrar-una-compra).
2. **Importar:** Registra una compra desde el XML de la factura del proveedor (ver abajo).
3. **Estado de pago:** **Pagado** o **Pendiente de pago**. Si la fecha de vencimiento ya pasó y no está pagada, la **F. Vencimiento** se ve en rojo.
4. **Pagos:** Registra o revisa los pagos de la compra (ver abajo).

En el menú **⋯** de cada compra:

5. **Editar:** Corrige la compra.
6. **Opciones:** Vuelve a descargar o imprimir la compra.
7. **Guía:** Registra la guía de remisión que te entregó el proveedor: su tipo, su número y, si quieres, el archivo escaneado.
8. **Anular:** Cancela la compra. **El stock que entró vuelve a bajar** en el mismo almacén.

Con **Ver detalle**, o haciendo clic en el número, como **F001-4590**, ves la compra completa. El ojo de **Productos** muestra lo que compraste sin abrirla.

:::note Nota
Una compra anulada se puede **Eliminar** desde el mismo menú. Si no ves **Editar**, **Anular** o **Eliminar**, tu usuario no tiene ese permiso: pídeselo al administrador.
:::

---

## <i class="ti ti-cash"></i> Paga una compra pendiente

Pulsa **Pagos** en la fila de la compra y luego **Nuevo**:

<img class="only-light" src="img/compra-pagos.png" alt="Ventana Pagos de la compra F001-4590 con un pago nuevo: Método de pago (1), Origen del dinero (2), el archivo del voucher (3), Monto (4), el botón para guardar el pago (5) y el Pendiente de pago (6)">
<img class="only-dark" src="img/compra-pagos-dark.png" alt="Ventana Pagos de la compra F001-4590 con un pago nuevo: Método de pago (1), Origen del dinero (2), el archivo del voucher (3), Monto (4), el botón para guardar el pago (5) y el Pendiente de pago (6)">

1. **Método de pago:** Por ejemplo, **Transferencia**.
2. **Origen del dinero:** La caja o cuenta de donde sale; por ejemplo, **BCP Cuenta corriente**. Para pagar en **Efectivo** necesitas tu caja abierta.
3. **Archivo:** Adjunta el voucher, si lo tienes. En **Referencia** puedes anotar el número de operación.
4. **Monto:** Cuánto pagas; por ejemplo, `975`. Puedes pagar por partes.
5. **✓:** Guarda el pago.
6. **Pendiente de pago:** Lo que aún debes. Cuando llega a cero, la compra pasa a **Pagado**.

:::tip Consejo
Para ver todo lo que debes a tus proveedores en un solo lugar, entra a [Cuentas por pagar](/docs/app/finanzas/cuentas-por-pagar).
:::

---

## <i class="ti ti-file-import"></i> Importa una compra desde XML

Si tu proveedor te envió la factura electrónica en XML, puedes registrar la compra sin escribirla:

1. Pulsa **Importar**.
2. Pulsa **Seleccione un archivo (xml)** y elige el archivo.

Antes de importar, revisa dos cosas:

- **El proveedor** debe estar registrado en [Proveedores](/docs/app/compras/proveedores) con el mismo RUC de la factura.
- **Cada producto** debe existir en **Productos/Servicios** con el mismo código que usa el proveedor en su factura, en el **Código Interno** o el **Modelo**.

:::warning Advertencia
Los productos que el sistema no reconoce **no se agregan a la compra, y no te avisa**. Después de importar, abre la compra con **Ver detalle** y revisa que estén todos los productos.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Anulé una compra por error.**
No hay opción para reactivarla. Regístrala de nuevo con **Nuevo**.

**¿Dónde busco una compra antigua?**
Pulsa **Mostrar filtros** y busca por número, fecha o proveedor. Con **Mostrar columnas** agregas columnas como **Orden de compra** o **Guía**.
