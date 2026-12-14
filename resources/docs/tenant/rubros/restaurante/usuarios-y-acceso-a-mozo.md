---
title: Usuarios y acceso a Mozo
description: "Crea a tus mozos, cajeros y personal de cocina con su rol y su PIN, y envíale a cada uno su enlace para entrar a Mozo sin contraseña."
sidebar_position: 2
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-users"></i> Usuarios y acceso a Mozo

Cada persona que usa Mozo necesita un usuario con un **rol**: el rol decide qué ve en Mozo. Créalos desde **Restaurante › Configuración** y envíales su enlace de acceso.

---

## <i class="ti ti-id-badge"></i> 1. Revisa los roles

Haz clic en **Restaurante** en el menú lateral, luego en **Configuración** y abre la pestaña **Usuarios**:

<img class="only-light" src="img/rest-usuarios.png" alt="Pestaña Usuarios con Nuevo Usuario (1), la lista de usuarios con su Correo y su Rol (2), los Accesos de cada rol (3) y Editar (4)">
<img class="only-dark" src="img/rest-usuarios-dark.png" alt="Pestaña Usuarios con Nuevo Usuario (1), la lista de usuarios con su Correo y su Rol (2), los Accesos de cada rol (3) y Editar (4)">

1. **Nuevo Usuario:** Crea un usuario de restaurante (paso 2).
2. **Usuario**, **Correo** y **Rol:** Todos los usuarios de tu empresa, con su rol en el restaurante.
3. **Accesos:** Lo que ve cada rol en Mozo:

| Rol | Accesos |
|---|---|
| **Administrador** | Todos los menús |
| **Caja** | POS, Mesas y Pedidos |
| **Mozo** | Mesas |
| **Cocina/Bar** | Comandas |

4. **Editar:** Cambia el rol, el nombre o el PIN del usuario.

Al mozo también puedes darle comandas, POS o cerrar mesas: mira [Configura tu restaurante](/docs/app/rubros/restaurante/configura-tu-restaurante#3-decide-como-llegan-las-comandas).

---

## <i class="ti ti-user-plus"></i> 2. Crea un usuario

Pulsa **Nuevo Usuario**:

<img class="only-light" src="img/rest-usuario-nuevo.png" alt="Ventana Nuevo Usuario con el Rol Mozo (1), el Nombre Carlos Huamán Rojas (2), el Pin (3) y Guardar (4)">
<img class="only-dark" src="img/rest-usuario-nuevo-dark.png" alt="Ventana Nuevo Usuario con el Rol Mozo (1), el Nombre Carlos Huamán Rojas (2), el Pin (3) y Guardar (4)">

1. **Rol:** Por ejemplo, **Mozo**.
2. **Nombre:** El nombre que se ve en Mozo; por ejemplo, `Carlos Huamán Rojas`.
3. **Pin:** 4 dígitos; por ejemplo, `1234`.
4. Pulsa **Guardar**. El sistema confirma "Usuario registrado".

Para **Caja** y **Administrador**, la ventana también pide **Correo electrónico** y **Contraseña**. Las formas de entrar a Mozo están en [Entrar a Mozo](/docs/mozo/entrar-a-mozo).

:::note Nota
- Para **Mozo** y **Cocina/Bar**, el sistema crea un correo interno (como `1794329886251@gmail.com`) y usa el PIN como contraseña. Es el correo que ves en la columna **Correo**.
- Los usuarios que creas aquí también entran al facturador. Para darles o quitarles permisos ahí, usa [Usuarios](/docs/app/configuracion/usuarios-y-permisos).
:::

---

## <i class="ti ti-link"></i> 3. Envía el enlace de acceso

Con el enlace, cada persona entra a Mozo directo, sin escribir su usuario ni su clave. Haz clic en **Acceso Mozo**, dentro de **Restaurante**:

<img class="only-light" src="img/rest-acceso-mozo.png" alt="Ventana Acceso a Mozo con la lista de usuarios con rol de restaurante (1) y el botón Generar enlace de cada uno (2)">
<img class="only-dark" src="img/rest-acceso-mozo-dark.png" alt="Ventana Acceso a Mozo con la lista de usuarios con rol de restaurante (1) y el botón Generar enlace de cada uno (2)">

1. **Usuarios:** Solo aparecen los que tienen un rol de restaurante.
2. **Generar enlace:** Crea el enlace de esa persona y lo copia. Pégalo en un mensaje (por ejemplo, por WhatsApp) y envíaselo.

:::warning Advertencia
El enlace no vence: sirve hasta que generes uno nuevo para esa persona. Si alguien deja de trabajar contigo, o pierde su celular, pulsa **Generar enlace** otra vez: el enlace anterior deja de funcionar.
:::

Para entrar tú a Mozo, pulsa **Ver Mozo**, al lado de **Configuración**: se abre Mozo con tu usuario, sin pedirte la clave.

Lo que ve cada persona al entrar está en el [Manual de mozo](/docs/mozo/entrar-a-mozo).

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Un usuario no aparece en Acceso Mozo.**
No tiene rol de restaurante. Asígnaselo con **Editar** en la pestaña **Usuarios**.

**El mozo olvidó su PIN.**
Pulsa **Editar** en su fila, escribe un PIN nuevo y guarda.
