---
title: Giros de Negocio
description: "Crea plantillas de módulos por rubro (ferretería, farmacia, restaurante…) para marcar de una vez los módulos de un cliente o de un plan."
sidebar_position: 7
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-briefcase"></i> Giros de Negocio

Un **giro de negocio** es una plantilla con los módulos que necesita un rubro; por ejemplo, una ferretería usa Compras, Inventario y Guías de Remisión. Cuando eliges un giro al [crear un cliente](/docs/admin/panel-admin/crear-empresa#3-modulos) o un [plan](/docs/admin/panel-admin/planes#modulos-predeterminados-sugeridos), sus módulos se marcan solos y no tienes que marcarlos uno por uno.

Para entrar, haz clic en **Giro de Negocio** en el menú lateral.

<img class="only-light" src="img/giros-vista-general.png" alt="Pantalla Giro de Negocio con el listado de giros Básico, Farmacia, Hotel, Restaurante y Ferretería y el botón Nuevo resaltado">
<img class="only-dark" src="img/giros-vista-general-dark.png" alt="Pantalla Giro de Negocio con el listado de giros Básico, Farmacia, Hotel, Restaurante y Ferretería y el botón Nuevo resaltado">

---

## <i class="ti ti-list"></i> 1. Listado de giros

<img class="only-light" src="img/giros-listado.png" alt="Tabla de giros de negocio con las columnas Nombre, Descripción, Módulos, Apps, Activo y Acciones numeradas del 1 al 6">
<img class="only-dark" src="img/giros-listado-dark.png" alt="Tabla de giros de negocio con las columnas Nombre, Descripción, Módulos, Apps, Activo y Acciones numeradas del 1 al 6">

1. **Nombre:** Nombre del giro. Los que vienen con el sistema (**Básico**, **Farmacia**, **Hotel** y **Restaurante**) llevan la etiqueta **Predeterminado**.
2. **Descripción:** Un resumen de lo que incluye.
3. **Módulos:** Cuántos menús del sistema marca el giro.
4. **Apps:** Cuántas funciones adicionales marca; por ejemplo, la app de farmacia.
5. **Activo:** Desactívalo para que el giro ya no aparezca al crear o editar clientes y planes.
6. **Acciones:** **Editar** abre su formulario y **Eliminar** lo borra.

:::note Nota
Los giros **Predeterminado** se pueden editar y desactivar, pero no eliminar.
:::

:::note Nota
Al crear un cliente o un plan también verás la opción **Completo**, que marca todos los módulos. No aparece en este listado porque el sistema la arma solo.
:::

:::danger Peligro
**Eliminar** no se puede deshacer. Solo puedes eliminar un giro que no use ningún plan ni cliente; si alguno lo usa, verás un mensaje que te dice qué plan o cliente lo usa. Si ya no quieres ofrecerlo, desactiva **Activo**.
:::

---

## <i class="ti ti-edit"></i> 2. Crea o edita un giro

Haz clic en **Nuevo** (arriba a la derecha) o en **Editar** dentro del listado.

<img class="only-light" src="img/giros-formulario.png" alt="Formulario Editar giro de negocio de Ferretería con Nombre (1), Descripción (2), Habilitar módulos (3), Habilitar apps (4), la casilla Activo (5) y el botón Guardar (6)">
<img class="only-dark" src="img/giros-formulario-dark.png" alt="Formulario Editar giro de negocio de Ferretería con Nombre (1), Descripción (2), Habilitar módulos (3), Habilitar apps (4), la casilla Activo (5) y el botón Guardar (6)">

1. **Nombre:** Por ejemplo, `Ferretería`. Es el nombre que verás al crear clientes y planes.
2. **Descripción (opcional):** Por ejemplo, `Ventas, compras, inventario y guías de remisión`.
3. **Habilitar módulos:** Los menús del sistema. Pulsa la flecha para ver las opciones de cada menú; al marcar una opción, su menú se marca solo.
4. **Habilitar apps:** Funciones adicionales, como **Ecommerce** o **Hoteles**.
5. **Activo (visible al crear o editar una empresa):** Lo mismo que el switch **Activo** del listado.
6. **Guardar:** Guarda el giro. Necesitas marcar al menos un módulo o una app.

:::note Nota
Cambiar un giro no cambia a los clientes ni a los planes que ya lo usan: sus módulos solo se marcan en el momento en que eliges el giro. Para que un cliente reciba los cambios, ábrelo con **Editar** en el Dashboard, vuelve a elegir el giro y guarda.
:::

:::tip Consejo
Si al crear un cliente cambias a mano los módulos que marcó el giro, la opción cambia a **Personalizado**. Si repites siempre los mismos cambios, crea un giro nuevo con esa combinación.
:::
