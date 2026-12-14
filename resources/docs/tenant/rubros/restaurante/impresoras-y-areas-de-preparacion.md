---
title: Impresoras y áreas de preparación
description: "Elige en qué impresora salen las comandas, los comprobantes y las precuentas, y crea áreas como Cocina o Bar para que cada comanda salga donde se prepara."
sidebar_position: 6
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-printer"></i> Impresoras y áreas de preparación

Decide en qué impresora sale cada papel del restaurante: la comanda para cocina, la precuenta para el cliente y el comprobante. Con las **áreas de preparación**, la comanda de un ceviche sale en cocina y la de una chicha, en el bar.

:::info Antes de empezar
Instala y activa [BuhoPrinter](/docs/app/configuracion/buhoprinter). Las impresoras que ves aquí son las que BuhoPrinter encontró en tus computadoras; sin él, las listas salen vacías.
:::

---

## <i class="ti ti-printer"></i> 1. Asigna tus impresoras

Haz clic en **Restaurante** en el menú lateral, luego en **Configuración** y abre la pestaña **Impresión**:

<img class="only-light" src="img/rest-impresion.png" alt="Pestaña Impresión con Impresora - Comanda (1), Impresora - Documents (2) e Impresora - Precuenta (3)">
<img class="only-dark" src="img/rest-impresion-dark.png" alt="Pestaña Impresión con Impresora - Comanda (1), Impresora - Documents (2) e Impresora - Precuenta (3)">

1. **Impresora - Comanda:** Donde salen las comandas; por ejemplo, **EPSON TM-T20 Cocina**. También es la impresora de los platos sin área de preparación.
2. **Impresora - Documents:** Donde salen los comprobantes; por ejemplo, **Caja 80mm**.
3. **Impresora - Precuenta:** Donde sale la precuenta que llevas a la mesa.

Cada impresora se guarda al elegirla. El sistema confirma "Asignación de impresoras actualizada.".

---

## <i class="ti ti-chef-hat"></i> 2. Crea tus áreas de preparación

Abre la pestaña **Áreas de preparación**:

<img class="only-light" src="img/rest-areas.png" alt="Pestaña Áreas de preparación con Permitir una impresora distinta por área (1), Impresora (2), Nombre del área (3), Guardar (4) y las áreas Cocina y Bar con su impresora (5)">
<img class="only-dark" src="img/rest-areas-dark.png" alt="Pestaña Áreas de preparación con Permitir una impresora distinta por área (1), Impresora (2), Nombre del área (3), Guardar (4) y las áreas Cocina y Bar con su impresora (5)">

1. **Permitir una impresora distinta por área:** Si está apagado, todas las áreas usan la **Impresora - Comanda**. Actívalo para que cada área tenga la suya.
2. **Impresora:** La impresora del área; por ejemplo, **EPSON TM-T20 Bar**.
3. **Nombre del área:** Por ejemplo, `Bar`.
4. Pulsa **Guardar**. El sistema confirma "Área de preparación creada correctamente".
5. **Áreas:** Con el lápiz cambias la impresora o el nombre; con el tacho eliminas el área.

Después, asigna el área a cada plato o bebida en el campo **Areas de preparación** del producto: mira [Tu carta](/docs/app/rubros/restaurante/tu-carta#2-crea-un-plato).

:::note Nota
Si eliminas un área, sus productos se quedan sin área y su comanda sale en la **Impresora - Comanda**.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Las listas de impresoras están vacías.**
BuhoPrinter no está activo o no encontró impresoras. Revisa [BuhoPrinter](/docs/app/configuracion/buhoprinter).

**No puedo elegir Solo impresora en Configuración adicional.**
Esas opciones necesitan BuhoPrinter activo. Mira [Configura tu restaurante](/docs/app/rubros/restaurante/configura-tu-restaurante#3-decide-como-llegan-las-comandas).
