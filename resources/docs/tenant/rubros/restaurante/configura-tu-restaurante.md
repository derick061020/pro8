---
title: Configura tu restaurante
description: "Crea los ambientes y las mesas de tu restaurante, guarda notas rápidas para cocina y decide cómo llegan las comandas y qué pueden hacer tus mozos y cajeros."
sidebar_position: 1
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-tools-kitchen-2"></i> Configura tu restaurante

Antes de tomar pedidos en Mozo, define cómo es tu local: sus ambientes, cuántas mesas tiene cada uno y cómo llegan los pedidos a cocina. Todo está en **Restaurante › Configuración**.

:::info Antes de empezar
- El menú **Restaurante** aparece si tu plan incluye el módulo de restaurante.
- Para imprimir comandas necesitas [BuhoPrinter](/docs/app/configuracion/buhoprinter) conectado.
:::

---

## <i class="ti ti-layout-grid"></i> 1. Crea tus ambientes y mesas

Haz clic en **Restaurante** en el menú lateral y luego en **Configuración**. Se abre la pestaña **Ambientes**:

<img class="only-light" src="img/rest-ambientes.png" alt="Pestaña Ambientes con los ambientes Delivery y Para Llevar (1), el ambiente Salón con el botón para cambiar su nombre (2), Habilitar ambiente (3), Cantidad de mesas (4) y Crear Nuevo Ambiente (5)">
<img class="only-dark" src="img/rest-ambientes-dark.png" alt="Pestaña Ambientes con los ambientes Delivery y Para Llevar (1), el ambiente Salón con el botón para cambiar su nombre (2), Habilitar ambiente (3), Cantidad de mesas (4) y Crear Nuevo Ambiente (5)">

1. **Delivery** y **Para Llevar:** Ambientes fijos para los pedidos que no se atienden en una mesa. Actívalos si los usas.
2. **Cambiar el nombre:** Con el lápiz cambias el nombre del ambiente; por ejemplo, de **Salón** a `Salón principal`.
3. **Habilitar ambiente:** Muestra u oculta el ambiente en Mozo.
4. **Cantidad de mesas:** Mueve la barra para elegir de 2 a 50 mesas; por ejemplo, 12 en el **Salón**.
5. **Crear Nuevo Ambiente:** Escribe el **Nombre del Ambiente** (por ejemplo, `Terraza`), elige la **Cantidad de mesas** y pulsa **Crear Ambiente**.

Cada cambio se guarda al momento. El sistema numera las mesas (1, 2, 3…) y, si bajas la cantidad, solo quita las mesas libres: una mesa con un pedido abierto no se borra.

---

## <i class="ti ti-notes"></i> 2. Guarda notas rápidas

En la pestaña **Notas rápidas**, escribe una indicación que tus mozos usan seguido y pulsa **Guardar**; por ejemplo, `Sin cebolla`, `Poco picante` o `Término medio`. En Mozo, el mozo las elige al agregar un plato, sin escribirlas.

---

## <i class="ti ti-adjustments"></i> 3. Decide cómo llegan las comandas

En la pestaña **Configuración adicional**:

<img class="only-light" src="img/rest-config-adicional.png" alt="Configuración adicional con Habilitar botones en Comanda: Solo impresora, Solo pantalla en cocina e Impresora y pantalla (1), Permisos adicionales para mozos (2), Permisos adicionales para cajero (3) y Otros permisos generales (4)">
<img class="only-dark" src="img/rest-config-adicional-dark.png" alt="Configuración adicional con Habilitar botones en Comanda: Solo impresora, Solo pantalla en cocina e Impresora y pantalla (1), Permisos adicionales para mozos (2), Permisos adicionales para cajero (3) y Otros permisos generales (4)">

1. **Habilitar botones en Comanda:** Cómo recibe cocina cada pedido:
   - **Solo impresora:** La comanda se imprime en cocina.
   - **Solo pantalla en cocina:** La comanda se ve en la pantalla de comandas, sin imprimir.
   - **Impresora y pantalla:** Se imprime y también se ve en pantalla.

   Las opciones con impresora necesitan BuhoPrinter activo. Sin BuhoPrinter, las comandas solo se muestran en pantalla.
2. **Permisos adicionales para mozos:** Por defecto, el mozo solo atiende mesas e imprime la precuenta. Activa **Habilitar comanda**, **Habilitar POS** o **Habilitar cerrar mesa** para darle más acceso.
3. **Permisos adicionales para cajero:** El cajero puede cerrar mesas. Desactiva **Habilitar cerrar mesa** si no quieres que lo haga.
4. **Imprimir el comprobante del facturador en lugar de la plantilla de mozo:** Mozo imprime la boleta o factura con el formato de tu facturador.

Los cambios de esta pestaña se guardan al momento.

---

## <i class="ti ti-arrow-right"></i> Qué sigue

- Crea a tus mozos, cajeros y cocina: mira [Usuarios y acceso a Mozo](/docs/app/rubros/restaurante/usuarios-y-acceso-a-mozo).
- Arma tu carta: mira [Tu carta](/docs/app/rubros/restaurante/tu-carta).
- Para atender mesas en Mozo, mira el [Manual de mozo](/docs/mozo/abrir-mesa).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Bajé la cantidad de mesas y una sigue apareciendo.**
Esa mesa tiene un pedido abierto o está unida a otra. Se quita cuando queda libre y vuelves a guardar la cantidad.

**No puedo desactivar el Salón.**
Algunos ambientes del sistema no se pueden desactivar. Puedes cambiarle el nombre o la cantidad de mesas.
