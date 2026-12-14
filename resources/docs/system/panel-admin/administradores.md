---
title: Administradores
description: "Crea usuarios para tu equipo en el panel admin y elige qué módulos y qué clientes puede ver cada uno."
sidebar_position: 3
last_update: 2026-10-29
version: Pro 9 (v9.5)
---

# <i class="ti ti-shield-lock"></i> Administradores

Crea usuarios para las personas de tu equipo que te ayudan a atender a tus clientes. A cada uno le eliges qué módulos del panel puede usar y qué clientes puede ver.

Para entrar, haz clic en **Administradores** en el menú lateral.

<img class="only-light" src="img/administradores-vista-general.png" alt="Pantalla Administradores con el listado de tres administradores de ejemplo y el botón Nuevo Administrador resaltado">
<img class="only-dark" src="img/administradores-vista-general-dark.png" alt="Pantalla Administradores con el listado de tres administradores de ejemplo y el botón Nuevo Administrador resaltado">

:::note Nota
Tu cuenta principal (la que recibiste al instalar o comprar el sistema) siempre tiene acceso a todo y no aparece en este listado.
:::

---

## <i class="ti ti-users"></i> 1. Listado de administradores

<img class="only-light" src="img/administradores-listado.png" alt="Tabla de administradores con tres usuarios de ejemplo y las columnas Nombre, Email, Módulos, Empresas, Crear Cliente, Estado y Acciones numeradas del 1 al 7">
<img class="only-dark" src="img/administradores-listado-dark.png" alt="Tabla de administradores con tres usuarios de ejemplo y las columnas Nombre, Email, Módulos, Empresas, Crear Cliente, Estado y Acciones numeradas del 1 al 7">

1. **Nombre:** Nombre del administrador.
2. **Email:** Correo con el que inicia sesión en el panel.
3. **Módulos:** **TODOS** si es Super Administrador. Si no, cuántos módulos tiene; por ejemplo, **3 módulos**.
4. **Empresas:** **TODAS** si es Super Administrador. Si no, cuántos clientes tiene asignados; por ejemplo, **2 empresas**.
5. **Crear Cliente:** Actívalo para que pueda crear clientes con el botón **Nuevo** del dashboard. En un Super Administrador siempre está activo.
6. **Estado:** Desactívalo para bloquear su acceso sin borrar el usuario. Al entrar, verá un aviso de cuenta inactiva.
7. **Acciones:** **Editar** abre su formulario y **Eliminar** borra el usuario. Si un administrador entra a esta pantalla, no ve estos botones en su propia fila: no puede editarse ni eliminarse a sí mismo.

Usa el filtro **Buscar** para encontrar un administrador por nombre o correo.

:::tip Consejo
Si alguien deja tu equipo, desactiva su **Estado** de inmediato. Así pierde el acceso al instante y conservas su configuración por si vuelve.
:::

:::danger Peligro
**Eliminar** borra al administrador y no se puede deshacer. Los Super Administradores no se pueden eliminar: primero quítales ese permiso.
:::

---

## <i class="ti ti-user-plus"></i> 2. Crear o editar un administrador

Haz clic en **Nuevo Administrador** (arriba a la derecha) o en **Editar** dentro del listado. El formulario tiene tres pestañas. Al terminar, pulsa **Guardar**.

### General

<img class="only-light" src="img/administradores-general.png" alt="Pestaña General del formulario Nuevo Administrador con los datos de Ana Torres Vega y los campos numerados del 1 al 6">
<img class="only-dark" src="img/administradores-general-dark.png" alt="Pestaña General del formulario Nuevo Administrador con los datos de Ana Torres Vega y los campos numerados del 1 al 6">

1. **Super Administrador:** Le da acceso a todos los módulos y a todos los clientes, incluidos los que se creen después. Al activarlo, las otras pestañas se marcan solas.
2. **Nombre:** Nombre completo; por ejemplo, Ana Torres Vega.
3. **Email:** Correo con el que iniciará sesión. No puede repetirse con otro administrador.
4. **Contraseña:** Mínimo 6 caracteres. Al editar se llama **Contraseña (opcional)**: déjala vacía para mantener la contraseña actual.
5. **Confirmar contraseña:** Repite la contraseña. **Guardar** se activa cuando ambas coinciden.
6. **Permitir crear nuevos clientes:** Lo mismo que la columna **Crear Cliente** del listado.

:::note Nota
El primer administrador que crees será Super Administrador aunque no actives el switch.
:::

:::warning Advertencia
Un Super Administrador puede hacer todo lo que haces tú, incluso crear otros administradores. Dale este permiso solo a personas de total confianza.
:::

### Módulos del sistema

Elige qué menús del panel verá. Los que no marques no aparecen en su menú, y si entra por el enlace directo verá un aviso de que no tiene permiso.

<img class="only-light" src="img/administradores-modulos.png" alt="Pestaña Módulos del sistema de Lucía Fernández Torres con el switch Activar todos los módulos (1) y la lista de módulos (2), con Dashboard, Pagos y Planes marcados">
<img class="only-dark" src="img/administradores-modulos-dark.png" alt="Pestaña Módulos del sistema de Lucía Fernández Torres con el switch Activar todos los módulos (1) y la lista de módulos (2), con Dashboard, Pagos y Planes marcados">

1. **Activar todos los módulos:** Marca o desmarca toda la lista de una vez.
2. **Lista de módulos:** Marca uno por uno. Por ejemplo, para alguien que atiende cobranzas basta con **Dashboard**, **Pagos** y **Planes**.

:::warning Advertencia
**Administradores**, **Configuración**, **Actualización**, **Backup** y **Logs** permiten cambiar cómo funciona todo el sistema. Márcalos solo si esa persona realmente los necesita.
:::

### Clientes asignados

Elige qué clientes verá en el **Listado de Clientes** del dashboard. Además de los que asignes, siempre verá los clientes que él mismo cree.

<img class="only-light" src="img/administradores-clientes.png" alt="Pestaña Clientes asignados de Lucía Fernández Torres con dos de tres empresas seleccionadas: buscador (1), botones de selección (2) y lista de empresas (3)">
<img class="only-dark" src="img/administradores-clientes-dark.png" alt="Pestaña Clientes asignados de Lucía Fernández Torres con dos de tres empresas seleccionadas: buscador (1), botones de selección (2) y lista de empresas (3)">

1. **Buscar por RUC o razón social:** Filtra la lista; por ejemplo, escribe `20601234567`.
2. **Botones de selección:**
   - **Solo seleccionadas:** muestra solo los clientes marcados.
   - **Asignar todas:** marca todos los clientes que existen hoy.
   - **Quitar todas:** desmarca todos.
3. **Lista de empresas:** Marca los clientes que podrá ver. Encima se indica cuántos llevas; por ejemplo, **2 de 3 empresas seleccionadas**.

:::warning Advertencia
Si no asignas ningún cliente, el administrador no verá ninguno, salvo los que él mismo cree.

**Asignar todas** no incluye a los clientes que se creen después: tendrás que asignarlos uno por uno. Si necesitas que vea siempre todos, actívale **Super Administrador**.
:::
