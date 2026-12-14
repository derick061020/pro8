---
title: Opciones de inventario
description: "Bloquea las ventas sin stock, genera el código interno de tus productos automáticamente y activa la revisión de inventario."
sidebar_position: 1
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-packages"></i> Opciones de inventario

Cuatro interruptores que cambian cómo el sistema controla tu stock. Cada uno se guarda al momento: no hay botón **Guardar**.

---

## <i class="ti ti-toggle-right"></i> 1. Elige tus opciones

Haz clic en **Configuración y más** en el menú lateral, luego en **Configuraciones Globales** y, en la sección **Avanzado**, elige **Inventarios**:

<img class="only-light" src="img/cfg-inventarios.png" alt="Configuraciones de inventario con Venta con restricción de stock (1), Validar stock al agregar producto (2), Generar automáticamente codigo interno del producto (3) y Revisión de inventario (4)">
<img class="only-dark" src="img/cfg-inventarios-dark.png" alt="Configuraciones de inventario con Venta con restricción de stock (1), Validar stock al agregar producto (2), Generar automáticamente codigo interno del producto (3) y Revisión de inventario (4)">

1. **Venta con restricción de stock:** En **Si**, el sistema no deja vender un producto si la venta deja su stock por debajo de cero: muestra "El producto … no tiene suficiente stock!". Aplica en el punto de venta y en Nuevo Comprobante. No aplica a los servicios.
2. **Validar stock al agregar producto:** Aparece cuando activas la restricción. En **Si**, Nuevo Comprobante revisa el stock al agregar cada producto, no recién al emitir.
3. **Generar automáticamente codigo interno del producto:** En **Si**, al crear un producto ya no necesitas escribir su **Código Interno**: el sistema le pone uno de 5 dígitos, como `00012`.
4. **Revisión de inventario:** En **Si**, aparece **Revisión de inventario** en el menú **Inventario**, para contar tu stock y [ajustarlo](/docs/app/inventario/ajustar-el-stock).

El sistema confirma cada cambio con "Configuración actualizada".

:::tip Consejo
Si vendes productos físicos, activa **Venta con restricción de stock**: evitas vender lo que no tienes y que tu stock quede en negativo.
:::
