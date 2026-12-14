---
title: Primeros pasos
description: "Lo que debes dejar listo antes de tu primera venta: datos de la empresa, conexión con SUNAT, sucursales y series, usuarios y productos."
sidebar_position: 1
last_update: 2026-10-30
version: Pro 9 (v9.5)
---

# <i class="ti ti-rocket"></i> Primeros pasos

¿Es tu primera vez en el sistema? Sigue estos pasos en orden. En unos minutos tendrás todo listo para emitir tu primera boleta o factura.

Cada paso tiene su propia página con el detalle. Aquí solo ves qué hacer y por qué.

---

## <i class="ti ti-checklist"></i> Tu lista de inicio

| Paso | Qué haces | Dónde |
|---|---|---|
| 1 | Revisa los datos de tu empresa y sube tu logo | [Configuración de Empresa](/docs/app/configuracion/empresa/datos-de-tu-empresa) |
| 2 | Conecta el sistema con SUNAT | El botón **Modo** de la barra superior |
| 3 | Revisa tus sucursales y series | **Configuración y más › Sucursales & Series** |
| 4 | Crea los usuarios de tu equipo | **Configuración y más › Usuarios** |
| 5 | Registra tus productos y servicios | **Productos/Servicios** |
| 6 | Haz tu primera venta | **POS** o **NC** en la barra superior |

---

## <i class="ti ti-building"></i> 1. Revisa los datos de tu empresa

Tu RUC, razón social y nombre comercial salen en cada comprobante. Revísalos en la pantalla **Empresa**; llegas rápido con el acceso **ME** de la barra superior. Mira el detalle en [Configuración de Empresa](/docs/app/configuracion/empresa/datos-de-tu-empresa).

<img class="only-light" src="img/primeros-pasos-empresa.png" alt="Pantalla Empresa con Nombre (1), Logo modo claro (2), SOAP Tipo (3), Usuario secundario SOL (4) y Certificado digital (5)">
<img class="only-dark" src="img/primeros-pasos-empresa-dark.png" alt="Pantalla Empresa con Nombre (1), Logo modo claro (2), SOAP Tipo (3), Usuario secundario SOL (4) y Certificado digital (5)">

1. **Nombre** y **Nombre comercial:** Revisa que estén bien escritos. El RUC aparece arriba, junto a **Datos de la Empresa**.
2. **Logo (modo claro):** Sube tu logo para que salga en tus boletas y facturas. Se recomienda una imagen de 700 × 300 píxeles.

Los números 3, 4 y 5 son para conectarte con SUNAT: los ves en el paso 2.

Mira el detalle de cada campo en [Configuración de Empresa](/docs/app/configuracion/empresa/datos-de-tu-empresa).

---

## <i class="ti ti-plug-connected"></i> 2. Conecta el sistema con SUNAT

En la barra superior ves un botón que dice en qué modo trabaja el sistema:

<img class="only-light" src="img/primeros-pasos-modo.png" alt="Barra superior con el botón Modo DEMO, Conectado a SUNAT, resaltado">
<img class="only-dark" src="img/primeros-pasos-modo-dark.png" alt="Barra superior con el botón Modo DEMO, Conectado a SUNAT, resaltado">

- **Modo: DEMO** (rojo): Es un modo de prueba. Los comprobantes se envían al entorno de pruebas de SUNAT y **no tienen validez**. Úsalo para practicar.
- **PRODUCCIÓN** (azul o verde): Los comprobantes son reales y tienen validez ante SUNAT.

Al hacer clic en el botón, se abre la pantalla **Empresa** del paso 1. Para pasar a Producción, usa los campos de la derecha:

3. **SOAP Tipo:** Cámbialo de **Demo** a **Producción** y pulsa **Guardar**.
4. **Usuario secundario SOL** y **Clave del usuario secundario SOL:** El usuario que creaste en SUNAT Operaciones en Línea. Se escribe con tu RUC delante; por ejemplo, `20601234567ELUSUARIO`.
5. **Certificado digital (.pfx):** Sube tu certificado digital con su **Contraseña** y pulsa **Aceptar**.

:::tip Consejo
Tus comprobantes pueden llegar a SUNAT por tres caminos: **directo a SUNAT**, por un **OSE** o por un **PSE**. Los pasos de arriba son para el envío directo. Si trabajas con un OSE o un PSE, mira qué cambia en [Tipos de conexión con SUNAT](/docs/app/informate/tipos-de-conexion).
:::

:::note Nota
Si los campos de **Entorno del sistema** se ven en gris, tu proveedor del sistema es quien configura la conexión con SUNAT. Pídele que te pase a Producción.
:::

:::danger Peligro
Si ya emitiste comprobantes en **Modo: DEMO**, al pasar a Producción el sistema te pide **Eliminar documentos de prueba**: borra todas las ventas, compras, cotizaciones y gastos de prueba. Esta acción no se puede deshacer.
:::

---

## <i class="ti ti-building-store"></i> 3. Revisa tus sucursales y series

Cada local donde vendes es una **sucursal**, y cada sucursal tiene sus **series**; por ejemplo, `F001` para facturas y `B001` para boletas. El sistema ya trae una sucursal principal.

Haz clic en **Configuración y más** y luego en **Sucursales & Series**.

<img class="only-light" src="img/primeros-pasos-sucursales.png" alt="Pantalla Sucursales con el botón Nuevo (1) y el botón Series de la Oficina Principal (2)">
<img class="only-dark" src="img/primeros-pasos-sucursales-dark.png" alt="Pantalla Sucursales con el botón Nuevo (1) y el botón Series de la Oficina Principal (2)">

1. **Nuevo:** Crea una sucursal, si tienes más de un local.
2. **Series:** Revisa o agrega las series de esa sucursal. Con el lápiz de **Acciones** corriges su dirección.

Mira el detalle en [Sucursales y series](/docs/app/configuracion/sucursales-y-series).

---

## <i class="ti ti-users"></i> 4. Crea los usuarios de tu equipo

Dale a cada persona su propio usuario, con acceso solo a lo que necesita. Así sabes quién emitió cada comprobante.

Haz clic en **Configuración y más** y luego en **Usuarios**.

<img class="only-light" src="img/primeros-pasos-usuarios.png" alt="Pantalla Usuarios con el botón Nuevo (1) y la columna Perfil (2), con un Administrador y un Vendedor">
<img class="only-dark" src="img/primeros-pasos-usuarios-dark.png" alt="Pantalla Usuarios con el botón Nuevo (1) y la columna Perfil (2), con un Administrador y un Vendedor">

1. **Nuevo:** Crea un usuario con su correo y contraseña, y marca los módulos que puede usar. Por ejemplo, un cajero solo necesita **Ventas** y **POS**.
2. **Perfil:** El tipo de usuario; por ejemplo, **Administrador** o **Vendedor**.

Mira el detalle en [Usuarios y permisos](/docs/app/configuracion/usuarios-y-permisos).

---

## <i class="ti ti-package"></i> 5. Registra tus productos y servicios

Crea lo que vendes con su precio. Haz clic en **Productos/Servicios** y luego en **Productos**.

<img class="only-light" src="img/primeros-pasos-productos.png" alt="Pantalla Productos con los botones Nuevo (1) e Importar (2) y la lista de productos con su precio de venta">
<img class="only-dark" src="img/primeros-pasos-productos-dark.png" alt="Pantalla Productos con los botones Nuevo (1) e Importar (2) y la lista de productos con su precio de venta">

1. **Nuevo:** Crea un producto, uno por uno. Mira [Crear un producto](/docs/app/productos/registrar-un-producto).
2. **Importar:** Carga todos tus productos juntos desde un Excel. Mira [Importar productos desde Excel](/docs/app/productos/importar-productos).

---

## <i class="ti ti-receipt"></i> 6. Haz tu primera venta

¡Listo! Ya puedes vender. Elige cómo:

- **POS (punto de venta):** Para vender rápido en mostrador. Mira el [Manual de usuario](/docs/usuario/emitir-comprobante).
- **NC (nuevo comprobante):** Para emitir una factura o boleta con todos los detalles Mira [Emitir una boleta o factura](/docs/app/ventas/emitir-boleta-o-factura).

:::tip Consejo
Haz tu primera venta en **Modo: DEMO** para practicar sin preocuparte. Cuando te sientas seguro, pasa a **PRODUCCIÓN**.
:::

---

## <i class="ti ti-arrow-right"></i> Sigue con

- [Conoce la pantalla](/docs/app/empieza-aqui/recorrido): para ubicar cada botón.
- [Dashboard](/docs/app/empieza-aqui/dashboard): para ver cómo va tu negocio.
- ¿Tu equipo solo vende y cobra? Envíales el [Manual de usuario](/docs/usuario): tiene lo justo para un turno de caja.
