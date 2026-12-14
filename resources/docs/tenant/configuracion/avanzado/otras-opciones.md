---
title: Otras opciones avanzadas
description: "Cuentas contables para exportar tus ventas, envío de notas de venta a otro servidor, importación de pedidos de MiTienda.PE y Vendeya Escritorio."
sidebar_position: 7
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-adjustments"></i> Otras opciones avanzadas

Opciones de la sección **Avanzado** de **Configuraciones Globales** que solo necesitas en casos puntuales.

---

## <i class="ti ti-calculator"></i> 1. Avanzado - Contable

Abre **Cuentas contables (Ventas)**: los números de cuenta del plan contable que llevan tus ventas al exportarlas para tu contador (Siscont, Concar y otros formatos).

Escribe las cuentas de **Total Soles**, **IGV Soles** y **Subtotal Soles**, las mismas en dólares (**Total Dólares**, **IGV Dólares**, **Subtotal Dólares**) y, si vendes exonerado o inafecto, las de **Exonerado** e **Inafecto**. Por ejemplo, `121201` para el total, `401111` para el IGV y `701111` para el subtotal. Pulsa **Guardar**: el sistema confirma "Cuentas actualizadas".

Pídele las cuentas a tu contador. Las exportaciones están en [Exportar a un sistema contable](/docs/app/contabilidad/exportar-a-sistema-contable).

---

## <i class="ti ti-notes"></i> 2. Nota de ventas

Esta opción no cambia cómo funcionan tus notas de venta: sirve para **enviar tus notas de venta a otro servidor** del sistema, por ejemplo al de tu casa matriz. Solo la ve un usuario administrador.

En la pestaña **Servidor De Destino**, escribe la **Url del servidor** sin `https://` (por ejemplo, `matriz.comercialandina.pe`) y la **Api del servidor** (el token de ese servidor), activa **Envio desde Nota de venta** y pulsa **Guardar**. En la lista de notas de venta aparece el botón **Migrar Datos**.

---

## <i class="ti ti-shopping-bag"></i> 3. MiTienda.PE

Aparece solo si tu cuenta tiene activada la importación de pedidos de MiTienda.PE; pídesela a tu proveedor del sistema. Define con qué datos entran los pedidos que importas de MiTienda.PE: **Sucursal**, **Serie para Factura**, **Serie para Boleta**, **Destino de pago** y **Moneda por defecto**.

Con **¿Generar automaticamente las Boleta/Factura?** en **Si**, cada pedido importado se emite como boleta o factura. Pulsa **Guardar**.

---

## <i class="ti ti-device-desktop"></i> 4. Vendeya Escritorio (Offline)

Aquí ves las computadoras que usan **Vendeya Escritorio**, la app para vender sin internet, y los eventos que envían al sincronizar. Mira el [manual de Vendeya](/docs/vendeya).
