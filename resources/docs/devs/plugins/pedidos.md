---
title: Pedidos y comprobantes
description: "Revisión de órdenes en WooCommerce, cambio de estados a Completado y verificación en el listado de comprobantes."
sidebar_position: 4
---

# <i class="ti ti-receipt"></i> Pedidos y comprobantes

Una vez realizada la venta en la tienda WooCommerce, el administrador debe gestionar la orden y comprobar que el comprobante fiscal se haya registrado correctamente en el facturador.

---

## 📦 1. Administración de Pedidos en WooCommerce

1. En el panel de WordPress diríjase a: **WooCommerce > Pedidos**.

![Listado de pedidos](img/pasos-post.png)
![Tabla de pedidos](img/pasos-post-2.png)

2. Haga clic sobre la orden para abrir el detalle.

![Detalle de la orden](img/pasos-post-3.png)

3. En el detalle del pedido se visualizan:
   - Datos del comprador y tipo de documento (DNI o RUC).
   - Ítems comprados y total.
   - Bloque de **FacturaloPeru API** con el payload JSON transmitido.

![Payload JSON](img/pasos-post-4.png)

4. Cuando el pago esté confirmado, cambie el estado de la orden a **Completado**.

![Cambio de estado](img/pasos-post-5.png)

5. Pulse el botón **Actualizar** para guardar los cambios.

![Actualizar orden](img/pasos-post-8.png)
![Estado completado](img/pasos-post-6.png)

---

## 📑 2. Verificación en Facturador Pro

1. Ingrese a la plataforma de Facturador Pro con el usuario de la empresa.
2. Navegue a **Ventas > Listado de comprobantes**.

![Listado en facturador](img/pasos-post-7.png)

3. Localice el comprobante generado con la serie y número correlativo asignado (ejemplo: `B001-15` o `F001-42`).
4. Verifique que figure en estado **Registrado** / **Aceptado**, con montos de base imponible e IGV coincidentes.
5. Desde aquí puede descargar el PDF para impresión o el XML con su respectivo CDR de SUNAT.