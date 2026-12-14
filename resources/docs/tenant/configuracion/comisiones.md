---
title: Comisiones
description: "Configura la comisión de cada vendedor sobre la utilidad, el incentivo por producto vendido y la comisión por cobrar a tiempo las ventas al crédito."
sidebar_position: 7
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-coin"></i> Comisiones

Hay tres formas de pagar comisiones a tu equipo. Las configuras aquí y ves cuánto le toca a cada uno en [Comisiones y utilidades](/docs/app/reportes/comisiones-y-utilidades).

| Comisión | Se calcula sobre | Reporte |
|---|---|---|
| **Vendedores** | La utilidad de lo que vendió cada vendedor. | Utilidad ventas |
| **Productos** | Cada unidad vendida de un producto. | Ventas |
| **Cuentas pendientes** | Los cobros a tiempo de las ventas al crédito. | Cuentas pendientes |

---

## <i class="ti ti-user-dollar"></i> 1. Comisión por vendedor

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Comisiones**, elige **Vendedores**:

<img class="only-light" src="img/cfg-comisiones-vendedores.png" alt="Comisiones por vendedor con Nuevo (1), los vendedores Rosa Quispe Mamani y Luis Paredes Soto con su Tipo Porcentaje (2) y su Comisión (3), y Editar (4)">
<img class="only-dark" src="img/cfg-comisiones-vendedores-dark.png" alt="Comisiones por vendedor con Nuevo (1), los vendedores Rosa Quispe Mamani y Luis Paredes Soto con su Tipo Porcentaje (2) y su Comisión (3), y Editar (4)">

1. **Nuevo:** Elige el **Vendedor**, el **Tipo comisión** y el **Monto**, y pulsa **Guardar**. Cada vendedor tiene una sola comisión.
2. **Tipo:** Usa **Porcentaje**.
3. **Comisión:** Por ejemplo, `5.00` para el 5 % de la utilidad.
4. **Editar:** Cambia la comisión.

La utilidad es la venta menos el costo de los productos: por eso cada producto necesita su precio de compra. Las ventas cuentan para el usuario que las registró.

:::warning Advertencia
No uses el tipo **Monto** en la comisión por vendedor: en lugar de un importe fijo, el sistema multiplica la utilidad por ese monto.
:::

---

## <i class="ti ti-package"></i> 2. Comisión por producto

En la sección **Comisiones**, elige **Productos**. Ves todos tus productos con su comisión, si tienen. Con **Mostrar filtros** buscas por nombre, código interno, marca o categoría.

Pulsa **Comisión** en el producto, elige el **Tipo comisión** y escribe la **Comisión**:

- **Monto:** Un importe por cada unidad vendida; por ejemplo, `0.50` por cada **Arroz Costeño Extra 5 kg**.
- **Porcentaje:** Un porcentaje del precio de venta; por ejemplo, `2` por cada **Aceite Primor 1 L**.

Pulsa **Guardar**. Con **Eliminar** quitas la comisión del producto; el producto no se borra.

---

## <i class="ti ti-clock-dollar"></i> 3. Comisión por cuentas pendientes

En la sección **Comisiones**, elige **Cuentas pendientes** y pulsa **Nuevo**. Elige el **Vendedor**, el **Tipo comisión** y el **Monto**:

- **Monto:** Un importe por cada cobro a tiempo.
- **Porcentaje:** Un porcentaje de cada cobro a tiempo.

La comisión cuenta los cobros de las ventas al crédito en las que ese usuario es el **vendedor asignado**, hechos hasta la fecha de vencimiento.

:::warning Advertencia
Para que esta comisión no salga en `0.00`, activa **Restricción para deuda vencida** en la pestaña **Extra** de [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada).
:::
