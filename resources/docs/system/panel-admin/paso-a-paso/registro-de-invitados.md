---
title: Deja que tus clientes se registren solos
sidebar_label: Registro de invitados
description: "Activa una página pública para que tus clientes creen su cuenta sin tu ayuda: qué preparar antes, qué ve tu cliente y qué hacer después."
sidebar_position: 1
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-user-plus"></i> Deja que tus clientes se registren solos

Con el **Registro de invitados**, tus clientes crean su cuenta desde una página web, eligen su plan y empiezan a usar el sistema sin que tú tengas que crearlos. Compartes un enlace, por ejemplo en tu web o por WhatsApp, y el resto lo hacen ellos.

Esta guía te lleva de principio a fin: qué preparar, cómo activarlo, qué ve tu cliente y qué te toca hacer después.

---

## <i class="ti ti-checklist"></i> 1. Prepara lo necesario

Antes de activar el registro, revisa estas tres cosas:

1. **El correo.** Al registrarse, tu cliente recibe un correo para confirmar su dirección, y **sin confirmarlo no puede entrar al sistema**. Configúralo en [Configuración › Notificaciones](/docs/admin/panel-admin/configuracion/notificaciones#1-correo) y haz una prueba de envío.
2. **Los planes.** Tu cliente elige entre los [planes](/docs/admin/panel-admin/planes) que tengan activo **Visible en listados**. Los planes de solo lectura, como **NRUS** e **Ilimitado**, no aparecen.
3. **La pasarela de pago**, solo si ofreces planes sin días de prueba. Configúrala en [Configuración › Pagos](/docs/admin/panel-admin/configuracion/pagos#1-pasarela-de-pago).

Los **Días de prueba** de cada plan cambian lo que pasa al registrarse:

| El plan… | Botón que ve tu cliente | Qué pasa |
|---|---|---|
| Cuesta S/ 0 | **CREAR CUENTA** | Se crea la cuenta. |
| Tiene días de prueba (por ejemplo, 7) | **EMPEZAR PRUEBA GRATIS** | Se crea la cuenta sin pedir tarjeta. Paga cuando terminan los días de prueba. |
| No tiene días de prueba | **SIGUIENTE** | Antes de crear la cuenta, paga con tarjeta. |

:::warning Advertencia
Si ofreces un plan sin días de prueba y no configuraste la pasarela de pago, tu cliente verá **"No hay un método de pago configurado"** y no podrá registrarse con ese plan.
:::

:::tip Consejo
Para que tus clientes prueben antes de pagar, ponle **Días de prueba** a tus planes; por ejemplo, 7 días. Así no les pides la tarjeta al registrarse.
:::

---

## <i class="ti ti-toggle-right"></i> 2. Activa el registro

Haz clic en **Configuración** en el menú lateral, luego en **General**, y busca la tarjeta **Otras configuraciones**.

<img class="only-light" src="../configuracion/img/configuracion-general-otras.png" alt="Tarjeta Otras configuraciones con Habilitar Registro de invitados (1), Validar RUC en el registro (2), URL de registro (3), Plan por defecto para nuevos registrados (4), Habilitar contraseña segura (5) y Habilitar descuento global en todos los clientes (6)">
<img class="only-dark" src="../configuracion/img/configuracion-general-otras-dark.png" alt="Tarjeta Otras configuraciones con Habilitar Registro de invitados (1), Validar RUC en el registro (2), URL de registro (3), Plan por defecto para nuevos registrados (4), Habilitar contraseña segura (5) y Habilitar descuento global en todos los clientes (6)">

1. Activa **Habilitar Registro de invitados**.
2. Deja activo **Validar RUC en el registro**. Así solo se pueden registrar empresas con un RUC real en SUNAT.
3. Copia la **URL de registro** con el ícono de copiar; por ejemplo, `https://tudominio.com/register`.
4. En **Plan por defecto para nuevos registrados**, elige el plan que aparecerá elegido al abrir la página; por ejemplo, **Básico**. Tu cliente puede cambiarlo.

Los cambios se guardan solos.

---

## <i class="ti ti-share"></i> 3. Comparte el enlace

Pega la **URL de registro** donde tus clientes la vean: en el botón "Prueba gratis" de tu web, en tus redes o en un mensaje de WhatsApp.

:::warning Advertencia
Cualquiera que tenga el enlace puede crear una cuenta. Si dejas de ofrecer el registro, desactiva **Habilitar Registro de invitados**: el enlace mostrará una página de registro deshabilitado.
:::

---

## <i class="ti ti-user-check"></i> 4. Qué ve tu cliente

Al abrir el enlace, tu cliente ve esta página:

<img class="only-light" src="img/registro-invitados-formulario.png" alt="Formulario público Regístrate gratis con el plan elegido a la izquierda (1) y los campos RUC con el botón SUNAT (2), Nombre de la empresa (3), Nombre de subdominio (4), Seleccionar plan (5), Correo de acceso (6), Contraseña (7) y el botón EMPEZAR PRUEBA GRATIS (8)">
<img class="only-dark" src="img/registro-invitados-formulario-dark.png" alt="Formulario público Regístrate gratis con el plan elegido a la izquierda (1) y los campos RUC con el botón SUNAT (2), Nombre de la empresa (3), Nombre de subdominio (4), Seleccionar plan (5), Correo de acceso (6), Contraseña (7) y el botón EMPEZAR PRUEBA GRATIS (8)">

1. **Tu plan seleccionado:** El precio, los días de prueba y lo que incluye el plan elegido.
2. **RUC:** Escribe su RUC de 11 dígitos; por ejemplo, `20611223344`. Debajo le avisa si ya hay una cuenta con ese RUC.
3. **Nombre de la empresa:** Con **Validar RUC en el registro** activo, se llena solo al pulsar **SUNAT**.
4. **Nombre de subdominio:** La dirección de su sistema; por ejemplo, `costaverde` se convierte en `costaverde.tudominio.com`. Solo letras y números; debajo le avisa si ya está en uso.
5. **Seleccionar plan:** Puede cambiar el plan que viene elegido.
6. **Correo de acceso:** El correo con el que va a iniciar sesión.
7. **Contraseña:** Al menos 6 caracteres.
8. **EMPEZAR PRUEBA GRATIS:** Crea la cuenta. El texto del botón cambia según el plan (ver la tabla del paso 1).

Al terminar, ve el enlace de su sistema y el botón **Ir a la plataforma**:

<img class="only-light" src="img/registro-invitados-exito.png" alt="Pantalla Cliente creado con éxito con el nombre de la empresa y el enlace de acceso a su sistema">
<img class="only-dark" src="img/registro-invitados-exito-dark.png" alt="Pantalla Cliente creado con éxito con el nombre de la empresa y el enlace de acceso a su sistema">

Además, le llega un correo para confirmar su dirección. Hasta que haga clic en el enlace del correo, al iniciar sesión verá una pantalla que le pide confirmarlo, desde donde puede pedir que se lo reenvíen.

---

## <i class="ti ti-clipboard-check"></i> 5. Revisa la cuenta nueva en tu panel

La cuenta aparece en el [Listado de Clientes](/docs/admin/panel-admin/dashboard#3-listado-de-clientes) del Dashboard, como cualquier otro cliente. Se crea así:

- **Plan y precio:** El plan que eligió, con su precio y cobro mensual.
- **Orden de pago:** Se crea una orden con la descripción **"Pago por autoregistro - Plan Básico"**. Si el plan tiene días de prueba, vence cuando terminan. La ves en [Pagos](/docs/admin/panel-admin/pagos#2-revisa-tus-ordenes).
- **Entorno Demo:** Sus comprobantes son de prueba y no se envían a SUNAT.

:::danger Peligro
Mientras la cuenta esté en **Demo**, los comprobantes que emita tu cliente **no son válidos ante SUNAT**. Cuando tu cliente te dé su usuario y clave SOL y su certificado digital, ábrelo con **Editar** en el Dashboard y cambia el entorno a **Producción** (ver [Entorno del sistema](/docs/admin/panel-admin/crear-empresa#4-entorno-del-sistema)). Avísale que, hasta entonces, no debe usarlo para sus ventas reales.
:::

:::tip Consejo
Aprovecha que abres su ficha con **Editar** para revisar sus **Módulos** y dejarle solo los que necesita su negocio (ver [Módulos](/docs/admin/panel-admin/crear-empresa#3-modulos)).
:::
