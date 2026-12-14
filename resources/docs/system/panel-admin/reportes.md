---
title: Reportes
description: "Revisa los bloqueos de acceso y las contraseñas vencidas de los usuarios de tus clientes, y exporta su contabilidad a programas contables."
sidebar_position: 15
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-report-analytics"></i> Reportes

Aquí revisas la seguridad de las cuentas de tus clientes y exportas su información contable. Para entrar, haz clic en **Reportes** en el menú lateral.

<img class="only-light" src="img/reportes-lista.png" alt="Pantalla Reportes con Reportes de Seguridad, que incluye Cuentas bloqueadas (1) y Usuarios con contraseña desactualizada (2), y Contabilidad con Vista Contable (3)">
<img class="only-dark" src="img/reportes-lista-dark.png" alt="Pantalla Reportes con Reportes de Seguridad, que incluye Cuentas bloqueadas (1) y Usuarios con contraseña desactualizada (2), y Contabilidad con Vista Contable (3)">

1. **Cuentas bloqueadas:** Quién quedó bloqueado por equivocarse de contraseña.
2. **Usuarios con contraseña desactualizada:** Quién no cambia su contraseña hace tiempo.
3. **Vista Contable:** Exporta las ventas de un cliente a su programa contable.

Cada reporte muestra primero la lista de tus clientes. Pulsa **Visualizar** (o **Exportar**, en la Vista Contable) en el cliente que quieres revisar.

:::note Nota
Estos reportes solo muestran información: no desbloquean usuarios ni cambian contraseñas. Para eso, usa [Restablecer contraseña](/docs/admin/panel-admin/dashboard#restablecer-contrasena) en el Dashboard o pídele a tu cliente que lo haga desde su sistema.
:::

---

## <i class="ti ti-lock"></i> 1. Cuentas bloqueadas

Cuando alguien se equivoca varias veces seguidas al iniciar sesión, el sistema bloquea el acceso un tiempo para protegerse de quien intenta adivinar contraseñas. Este reporte te muestra esos bloqueos.

<img class="only-light" src="img/reportes-bloqueos.png" alt="Ventana de bloqueos de Comercial Andina con dos bloqueos de ejemplo: fecha y hora, correo, transacción, IP, ubicación, dispositivo, plataforma y navegador">
<img class="only-dark" src="img/reportes-bloqueos-dark.png" alt="Ventana de bloqueos de Comercial Andina con dos bloqueos de ejemplo: fecha y hora, correo, transacción, IP, ubicación, dispositivo, plataforma y navegador">

- **Fecha y Hora** y **Correo:** Cuándo se bloqueó y con qué correo intentaron entrar.
- **Ip** y **Ubicación:** Desde dónde intentaron entrar. Pulsa el ojo para ver el país, la región y la ciudad.
- **Dispositivo**, **Tipo dispositivo**, **Plataforma** y **Navegador:** Desde qué equipo y programa.

Con **Filtrar por** buscas por fecha u otro dato.

:::warning Advertencia
Si ves muchos bloqueos del mismo correo desde lugares o equipos que tu cliente no reconoce, alguien podría estar intentando entrar a su cuenta. Avísale para que cambie su contraseña.
:::

---

## <i class="ti ti-key"></i> 2. Usuarios con contraseña desactualizada

Muestra los usuarios de un cliente que no cambiaron su contraseña en el plazo que fijó ese cliente en su sistema; por ejemplo, cada 3 meses.

<img class="only-light" src="img/reportes-contrasena.png" alt="Ventana de usuarios con contraseña desactualizada de Comercial Andina con las columnas Email, Nombre, Perfil y Sucursal">
<img class="only-dark" src="img/reportes-contrasena-dark.png" alt="Ventana de usuarios con contraseña desactualizada de Comercial Andina con las columnas Email, Nombre, Perfil y Sucursal">

Por cada usuario ves su **Email**, su **Nombre**, su **Perfil** (por ejemplo, **Vendedor**) y su **Sucursal**.

:::tip Consejo
Revisa este reporte en los clientes con muchos usuarios. Una contraseña que no cambia en mucho tiempo es más fácil de robar o adivinar.
:::

---

## <i class="ti ti-calculator"></i> 3. Vista Contable

Exporta las ventas de un cliente en el formato de su programa contable, para que su contador las importe sin digitarlas. También entras desde **Contabilidad** en el menú lateral.

<img class="only-light" src="img/reportes-contable.png" alt="Ventana para exportar la contabilidad de Comercial Andina con el Periodo (1), el programa en Exportar a (2) y el botón Generar (3)">
<img class="only-dark" src="img/reportes-contable-dark.png" alt="Ventana para exportar la contabilidad de Comercial Andina con el Periodo (1), el programa en Exportar a (2) y el botón Generar (3)">

1. **Periodo:** El mes que quieres exportar; por ejemplo, 10/2026.
2. **Exportar a:** El programa contable: **CONCAR**, **SISCONT**, **FOXCONT** o **CONTASIS**.
3. **Generar:** Descarga el archivo. Envíaselo a tu cliente o a su contador.
