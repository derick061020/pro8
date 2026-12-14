---
title: Multi Usuarios
description: "Vincula varias empresas a la cuenta de un mismo usuario para que entre a todas con un solo correo y contraseña."
sidebar_position: 5
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-users-group"></i> Multi Usuarios

Cuando una persona maneja **más de una empresa**, puedes vincular sus empresas a su **misma cuenta**. Así entra a todas con el mismo correo y contraseña, y pasa de una a otra sin cerrar sesión.

Por ejemplo, Rosa Quispe administra Comercial Andina S.A.C. y también El Buen Sabor E.I.R.L. y Ferretería Los Andes S.R.L. En vez de tener tres cuentas, usa la suya de Comercial Andina para las tres.

Para entrar, haz clic en **Multi Usuarios** en el menú lateral.

<img class="only-light" src="img/multiusuario-vista-general.png" alt="Pantalla Multi Usuarios con la ayuda ¿Qué hace este módulo?, el listado de usuarios con sus empresas vinculadas y el botón Vincular empresa resaltado">
<img class="only-dark" src="img/multiusuario-vista-general-dark.png" alt="Pantalla Multi Usuarios con la ayuda ¿Qué hace este módulo?, el listado de usuarios con sus empresas vinculadas y el botón Vincular empresa resaltado">

La primera vez verás un recuadro **¿Qué hace este módulo?** con un resumen. Ciérralo con la **X**; para volver a verlo, pulsa **¿Cómo funciona?**.

---

## <i class="ti ti-link"></i> 1. Vincula sus empresas

Haz clic en **Vincular empresa** (arriba a la derecha).

<img class="only-light" src="img/multiusuario-vincular.png" alt="Modal Vincular otra empresa al usuario con el Vendedor de Comercial Andina (1), el selector de empresas (2), las dos empresas elegidas con su botón Quitar (3) y el botón Vincular 2 empresas (4)">
<img class="only-dark" src="img/multiusuario-vincular-dark.png" alt="Modal Vincular otra empresa al usuario con el Vendedor de Comercial Andina (1), el selector de empresas (2), las dos empresas elegidas con su botón Quitar (3) y el botón Vincular 2 empresas (4)">

1. **Usuario (dueño de la cuenta):** Busca a la persona por su nombre o correo. Debajo verás **Su empresa principal**, que es la empresa donde ya tiene su cuenta.
2. **Empresas a vincular con su cuenta:** Elige una empresa y se agrega a la lista; repite para agregar más. Solo aparecen las empresas donde todavía no tiene acceso. Si quedan dos o más, pulsa **Agregar las N restantes** para agregarlas todas de una vez.
3. **Empresas elegidas:** Pulsa **Quitar** para sacar una empresa antes de vincular.
4. **Vincular empresa** (o **Vincular N empresas**, si elegiste varias): Crea los vínculos.

Al vincular, el sistema crea a la persona como usuario en cada empresa elegida, con el mismo nombre, correo, contraseña y perfil (por ejemplo, **Administrador**). En cada una queda asignada al primer establecimiento y ve los módulos del plan de esa empresa.

Si una empresa ya tiene un usuario con el mismo correo, el sistema no crea otro: vincula ese usuario a la cuenta. Conserva su perfil, sus permisos y todo lo que ya registró, y toma la contraseña de la empresa principal.

:::warning Advertencia
Ese usuario ya no entrará con su contraseña anterior, sino con la de su empresa principal. Avísale antes de vincular.

Si su correo ya está en otra cuenta vinculada, esa empresa se salta y verás, por ejemplo: **"Se vincularon 2 empresas. 1 no se vinculó porque su correo ya pertenece a otra cuenta vinculada."**
:::

:::warning Advertencia
La persona tendrá en la otra empresa el mismo perfil que en su empresa principal (salvo que ya tuviera un usuario ahí). Si es **Administrador**, podrá ver y cambiar todo en las dos empresas. Vincula solo a personas autorizadas por el dueño de cada empresa.
:::

---

## <i class="ti ti-list"></i> 2. Revisa los vínculos

<img class="only-light" src="img/multiusuario-listado.png" alt="Listado de Multi Usuarios con Rosa Quispe Mamani y Luis Ccama Flores: columnas Usuario (1), Empresa principal (2) y Empresas vinculadas (3), botón para desvincular (4) y botón Vincular empresa de la fila (5)">
<img class="only-dark" src="img/multiusuario-listado-dark.png" alt="Listado de Multi Usuarios con Rosa Quispe Mamani y Luis Ccama Flores: columnas Usuario (1), Empresa principal (2) y Empresas vinculadas (3), botón para desvincular (4) y botón Vincular empresa de la fila (5)">

1. **Usuario:** Nombre y correo de la persona.
2. **Empresa principal:** Su empresa original, con su RUC, su dirección web y su perfil.
3. **Empresas vinculadas:** Las otras empresas a las que entra con su cuenta. Si son muchas, pulsa **+ N más** para verlas todas.
4. **X (Desvincular):** Quita esa empresa de su cuenta (ver [Desvincula una empresa](#4-desvincula-una-empresa)).
5. **Vincular empresa:** Vincula otra empresa a esta misma persona, con el usuario ya elegido.

En los filtros, encima de la tabla, elige **Correo del usuario**, **Empresa principal** o **Empresa vinculada** y escribe en **Buscar**.

---

## <i class="ti ti-switch-horizontal"></i> 3. Cómo cambia de empresa tu cliente

Tu cliente inicia sesión en su empresa principal, como siempre. Luego, en su sistema aparece **Cambiar empresa** con la lista de sus empresas. Puede estar en el menú de su usuario (arriba a la derecha) o en el menú lateral, según cómo esté configurado.

Al elegir otra empresa, entra a ella sin volver a escribir su contraseña.

:::note Nota
La contraseña se copia al vincular. Si después la cambia en su empresa principal, sus empresas vinculadas quedan con la misma contraseña. Lo mismo pasa si usas **Restablecer contraseña** en el [Dashboard](/docs/admin/panel-admin/dashboard#restablecer-contrasena). Si la cambia dentro de una empresa vinculada, las demás no se actualizan.
:::

---

## <i class="ti ti-unlink"></i> 4. Desvincula una empresa

Pulsa la **X** de la empresa en la columna **Empresas vinculadas** y confirma con **Desvincular**. Su empresa principal no se ve afectada.

Al desvincular, el sistema borra el usuario que había creado para esa persona en la otra empresa. Si ese usuario ya existía antes de vincular, no se borra: queda en la empresa como un usuario normal, con la contraseña que tenga en ese momento.

:::warning Advertencia
Si la persona ya registró algo en esa empresa (comprobantes, notas de venta, compras, cajas, guías, etc.), no se puede desvincular (salvo que ese usuario ya existiera antes de vincular). Verás el mensaje **"El usuario ya registró … en esta empresa, por eso no se puede desvincular."** Así se conserva quién emitió cada documento.
:::
