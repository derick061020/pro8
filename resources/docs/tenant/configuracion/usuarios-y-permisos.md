---
title: Usuarios y permisos
description: "Crea los usuarios de tu equipo, elige qué módulos y acciones puede usar cada uno, su sucursal y la serie con la que emite por defecto."
sidebar_position: 8
last_update: 2026-11-10
version: Pro 9 (v9.5)
---

# <i class="ti ti-users"></i> Usuarios y permisos

Cada persona que entra al sistema necesita su propio usuario. Así sabes quién emitió cada comprobante y le das acceso solo a lo que necesita: un vendedor puede vender y registrar clientes sin ver tus compras ni tu contabilidad.

:::info Antes de empezar
- Crea la sucursal donde trabajará el usuario y sus series: mira [Sucursales y series](/docs/app/configuracion/sucursales-y-series).
- Solo un usuario **Administrador** puede crear y editar usuarios.
:::

---

## <i class="ti ti-list-details"></i> 1. Revisa tus usuarios

Haz clic en **Configuración y más** en el menú lateral y luego en **Usuarios**:

<img class="only-light" src="img/cfg-usuarios.png" alt="Usuarios con Nuevo (1), Mostrar columnas (2), las columnas Perfil (3) y Sucursal (4), el estado del Bot (5) y el menú de opciones de cada usuario (6)">
<img class="only-dark" src="img/cfg-usuarios-dark.png" alt="Usuarios con Nuevo (1), Mostrar columnas (2), las columnas Perfil (3) y Sucursal (4), el estado del Bot (5) y el menú de opciones de cada usuario (6)">

1. **Nuevo:** Crea un usuario (paso 2).
2. **Mostrar columnas:** Elige qué columnas ver; por ejemplo, **Teléfono** o **Api Token**. El sistema recuerda tu elección.
3. **Perfil:** **Administrador** o **Vendedor**.
4. **Sucursal:** Donde trabaja el usuario.
5. **Bot:** Si el usuario puede usar el bot de WhatsApp. El interruptor se activa solo si el usuario tiene su **N° Celular personal** (paso 4).
6. **⋯:** **Editar**, **Inhabilitar** o **Eliminar** el usuario (paso 6).

---

## <i class="ti ti-user-plus"></i> 2. Crea el usuario

Pulsa **Nuevo**. En la pestaña **Datos de Usuario**:

<img class="only-light" src="img/cfg-usuario.png" alt="Ventana Nuevo Usuario con la pestaña Datos de Usuario: Nombre Ana Flores Ramos (1), Correo electrónico (2), Pin (3), Sucursal Tienda Ate (4), Contraseña y Confirmar Contraseña (5), Perfil Vendedor (6) y Guardar (7)">
<img class="only-dark" src="img/cfg-usuario-dark.png" alt="Ventana Nuevo Usuario con la pestaña Datos de Usuario: Nombre Ana Flores Ramos (1), Correo electrónico (2), Pin (3), Sucursal Tienda Ate (4), Contraseña y Confirmar Contraseña (5), Perfil Vendedor (6) y Guardar (7)">

1. **Nombre:** El que se ve en el sistema y en los reportes; por ejemplo, `Ana Flores Ramos`.
2. **Correo electrónico:** Con el que el usuario inicia sesión; por ejemplo, `ana@comercialandina.example`. No puede estar usado por otro usuario y después no se puede cambiar.
3. **Pin:** Opcional. 4 dígitos para que el usuario entre a [Mozo](/docs/app/rubros/restaurante/usuarios-y-acceso-a-mozo) en restaurantes.
4. **Sucursal:** Donde trabaja; por ejemplo, **Tienda Ate**. Sus comprobantes salen de esa sucursal.
5. **Contraseña** y **Confirmar Contraseña:** Mínimo 6 caracteres.
6. **Perfil:**
   - **Administrador:** Puede crear y editar usuarios, y elegir cualquier serie al emitir.
   - **Vendedor:** Aparece en la lista de vendedores al vender y emite con la serie que le asignes (paso 5).
7. **Guardar:** Antes revisa las demás pestañas. El sistema confirma "Usuario registrado".

---

## <i class="ti ti-lock-access"></i> 3. Elige sus permisos

Abre la pestaña **Permisos**:

<img class="only-light" src="img/cfg-usuario-permisos.png" alt="Pestaña Permisos con Seleccionar todo (1), los módulos Ventas y Clientes marcados (2), Permisos App (3), Otros Permisos con Recrear documentos y Editar precios de productos (4), y los permisos de Pagos (5) y Compras (6)">
<img class="only-dark" src="img/cfg-usuario-permisos-dark.png" alt="Pestaña Permisos con Seleccionar todo (1), los módulos Ventas y Clientes marcados (2), Permisos App (3), Otros Permisos con Recrear documentos y Editar precios de productos (4), y los permisos de Pagos (5) y Compras (6)">

1. **Seleccionar todo:** Marca todos los módulos.
2. **Permisos Módulos:** Los menús que verá el usuario; por ejemplo, **Ventas** y **Clientes**. Con la flecha **▸** abres un módulo y eliges solo algunas de sus opciones. Marca al menos uno: si no, el sistema dice "Debe seleccionar al menos un módulo".
3. **Permisos App:** Lo que el usuario puede usar en la app móvil; por ejemplo, **Boleta electrónica** y **Clientes**.
4. **Otros Permisos:**
   - **Recrear documentos:** Muestra **Volver a recrear** en la lista de comprobantes, para regenerar el XML de un comprobante que no se pudo enviar.
   - **Editar precios de productos:** Deja cambiar el precio al vender en el punto de venta, Nuevo Comprobante, notas de venta, cotizaciones y pedidos. Desmárcalo para que el vendedor venda solo a tu precio.
   - **Modificar envio individual:** Solo para **Administrador**. Deja pasar una boleta del envío individual al resumen diario.
5. **Pagos:** **Agregar** y **Eliminar** pagos desde la lista de comprobantes.
6. **Compras:** **Editar**, **Anular** y **Eliminar** compras desde la lista de compras.

Los permisos de **Pagos** y **Compras** vienen marcados: desmarca los que el usuario no deba usar.

:::warning Advertencia
Con **Recrear documentos**, **Volver a recrear** aparece en cualquier comprobante, incluso en los ya aceptados por SUNAT, y lo devuelve a **Registrado** sin pedir confirmación. Dale este permiso solo a quien revisa los comprobantes con error.
:::

---

## <i class="ti ti-id"></i> 4. Completa sus datos personales

La pestaña **Datos personales** es opcional: documento, nombres, fecha de nacimiento, correos, dirección, cargo y foto.

Llena el **N° Celular personal** si el usuario va a usar el bot de WhatsApp: el bot solo atiende a los números registrados aquí. Luego activa **Bot de WhatsApp**. Mira [WhatsApp](/docs/app/configuracion/empresa/whatsapp).

---

## <i class="ti ti-file-settings"></i> 5. Asígnale su serie

Abre la pestaña **Config. Documentos**:

<img class="only-light" src="img/cfg-usuario-documentos.png" alt="Pestaña Config. Documentos con ¿Múltiples tipos de documento por defecto? en No (1), el Documento Boleta de venta electrónica (2) y la Serie BB02 (3)">
<img class="only-dark" src="img/cfg-usuario-documentos-dark.png" alt="Pestaña Config. Documentos con ¿Múltiples tipos de documento por defecto? en No (1), el Documento Boleta de venta electrónica (2) y la Serie BB02 (3)">

1. **¿Múltiples tipos de documento por defecto?:** Déjalo en **No** para asignar un solo tipo de comprobante.
2. **Documento:** El que aparece elegido al vender; por ejemplo, **BOLETA DE VENTA ELECTRÓNICA**.
3. **Serie:** Por ejemplo, **BB02**. Solo salen las series de la sucursal del usuario.

Al vender en el punto de venta o en Nuevo Comprobante, la boleta y la serie **BB02** ya aparecen elegidas. Si el usuario es **Vendedor**, al emitir una boleta solo puede usar la serie **BB02**.

Con **Si** agregas varias filas con **[+ Agregar]**: una serie por cada tipo de comprobante (factura, boleta, nota de venta). En ese modo la serie solo aparece elegida al cambiar de tipo; el usuario puede elegir otra.

---

## <i class="ti ti-user-off"></i> 6. Edita, inhabilita o elimina un usuario

En el menú **⋯** del usuario:

| Opción | Qué hace |
|---|---|
| **Editar** | Cambia sus datos, permisos y series. No cambia el correo. |
| **Inhabilitar** | El usuario ya no puede trabajar en el sistema y su nombre queda con **(SUSPENDIDO)**. Su historial se mantiene. Con **Habilitar** lo reactivas. |
| **Eliminar** | Borra el usuario. Solo funciona si nunca registró ventas, compras ni otros movimientos. |

Si el usuario ya tiene movimientos, **Eliminar** muestra "Error al intentar eliminar": usa **Inhabilitar**. El usuario administrador principal no se puede inhabilitar ni eliminar.

:::note Nota
Si tu plan limita la cantidad de usuarios y ya llegaste al tope, al crear o habilitar uno el sistema dice "Ha superado el límite permitido para crear/activar usuarios". Inhabilita a quien ya no trabaja contigo o pídele a tu proveedor del sistema que amplíe tu plan.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Cambié la contraseña de un usuario y sigue entrando con la anterior.**
Al editar, el sistema puede ignorar la contraseña nueva aunque diga "Usuario actualizado": depende de cómo tu proveedor configuró el servidor. Si te pasa, pídele a tu proveedor del sistema que la cambie.

**Un usuario inhabilitado dice que puede iniciar sesión.**
Puede escribir su correo y contraseña, pero no puede abrir ninguna pantalla.

**¿Para qué es el Api Token?**
Es la clave para conectar otros sistemas con el tuyo por API. Lo ves con **Mostrar columnas** › **Api Token**. Al editar el usuario, **Generar Token** crea uno nuevo al instante y el anterior deja de funcionar.
