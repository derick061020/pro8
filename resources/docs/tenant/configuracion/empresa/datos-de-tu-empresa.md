---
title: Datos de tu empresa
sidebar_label: Empresa
description: "Revisa la razón social y el nombre comercial, sube tu logo, registra tu cuenta de detracciones, conecta el sistema con SUNAT y activa los pagos en línea."
sidebar_position: 1
last_update: 2026-11-04
version: Pro 9 (v9.5)
---

# <i class="ti ti-building"></i> Datos de tu empresa

En la pantalla **Empresa** están los datos que salen en todos tus comprobantes y la conexión con SUNAT.

Para entrar, haz clic en **Configuración y más**, luego en **Configuraciones Globales**, y en la sección **Empresa** elige **Empresa**. También llegas con el acceso rápido **ME** de la barra superior.

:::note Nota
Cada tarjeta de la pantalla tiene su propio botón **Guardar**. Pulsa el de la tarjeta que cambiaste.
:::

---

## <i class="ti ti-id"></i> 1. Datos de la empresa y logo

<img class="only-light" src="img/config-empresa-datos.png" alt="Tarjeta Datos de la Empresa con Nombre (1), Título (nombre web) (2), Logo (modo claro) (3), Favicon (4), N° Cuenta de detracción (5), Rúbrica (6) y Guardar (7)">
<img class="only-dark" src="img/config-empresa-datos-dark.png" alt="Tarjeta Datos de la Empresa con Nombre (1), Título (nombre web) (2), Logo (modo claro) (3), Favicon (4), N° Cuenta de detracción (5), Rúbrica (6) y Guardar (7)">

1. **Nombre** y **Nombre comercial:** Tu razón social y el nombre con el que te conocen tus clientes; por ejemplo, `Comercial Andina S.A.C.`. El **RUC** se muestra arriba y no se puede cambiar.
2. **Título (nombre web):** El texto de la pestaña del navegador. Recarga la página para verlo.
3. **Logo (modo claro)** y **Logo (modo oscuro):** Arrastra tu logo o pulsa **Seleccionar imagen**. El de modo claro sale en tus boletas y facturas. Usa PNG, JPG, GIF o SVG de hasta 2 MB; se recomienda 700 × 300 píxeles.
4. **Favicon (ícono web):** El ícono pequeño de la pestaña del navegador. Usa una imagen cuadrada en PNG con fondo transparente.
5. **N° Cuenta de detracción:** Tu cuenta de detracciones del Banco de la Nación; por ejemplo, `00-741-123456`. La necesitas para [emitir facturas con detracción](/docs/app/ventas/casos-especiales/detraccion). Al lado, **MTC** es tu número de registro del MTC, si haces transporte de carga.
6. **Rúbrica (Firma digital):** La imagen de tu firma o sello. Sale en el PDF de las órdenes de pedido.
7. **Guardar:** Guarda los cambios de esta tarjeta.

---

## <i class="ti ti-plug-connected"></i> 2. Conexión con SUNAT

Las tarjetas de la derecha conectan el sistema con SUNAT.

<img class="only-light" src="img/config-empresa-sunat.png" alt="Tarjetas Entorno del sistema con SOAP Tipo (1), SOAP Envio (2), Usuario secundario SOL (3), Client ID (4) y Guardar (5); Certificado digital (6) y Servicio PSE (7)">
<img class="only-dark" src="img/config-empresa-sunat-dark.png" alt="Tarjetas Entorno del sistema con SOAP Tipo (1), SOAP Envio (2), Usuario secundario SOL (3), Client ID (4) y Guardar (5); Certificado digital (6) y Servicio PSE (7)">

1. **SOAP Tipo:** **Demo** para practicar sin validez o **Producción** para emitir comprobantes reales.
2. **SOAP Envio:** Por dónde llegan tus comprobantes a SUNAT: directo (**Sunat**) o por un **OSE**.
3. **Usuario secundario SOL** y su clave: El usuario que creaste en SUNAT Operaciones en Línea, con tu RUC delante; por ejemplo, `20601234567ELUSUARIO`. Usa el ícono del ojo para ver lo que escribiste.
4. **Client ID** y **Client Secret (Clave):** Las credenciales de la API de SUNAT de ese usuario. Se usan para las guías electrónicas y [SIRE](/docs/app/contabilidad/sire).
5. **Guardar:** Guarda la tarjeta **Entorno del sistema**.
6. **Certificado digital (.pfx):** Pulsa **Seleccionar un archivo (.pfx)**, escribe su **Contraseña** y pulsa **Aceptar**.
7. **Servicio PSE:** Actívalo solo si un PSE envía tus comprobantes por ti.

Qué llenar depende de cómo te conectas. Mira el paso a paso de cada caso en [Tipos de conexión con SUNAT](/docs/app/informate/tipos-de-conexion).

:::note Nota
Si estos campos se ven en gris, tu proveedor del sistema es quien configura la conexión con SUNAT.
:::

:::danger Peligro
Si emitiste comprobantes en **Demo**, al pasar a **Producción** el sistema te pide **Eliminar documentos de prueba**: borra todas las ventas, compras, cotizaciones y gastos de prueba. Esta acción no se puede deshacer.
:::

---

## <i class="ti ti-credit-card"></i> 3. Validador de documentos y pagos en línea

<img class="only-light" src="img/config-empresa-pagos.png" alt="Tarjetas Consulta integrada de CPE con Client ID (1), y Configuración de pagos con las pestañas Yape, Mercado Pago, Culqi e Izipay (2) y el interruptor Habilitar (3)">
<img class="only-dark" src="img/config-empresa-pagos-dark.png" alt="Tarjetas Consulta integrada de CPE con Client ID (1), y Configuración de pagos con las pestañas Yape, Mercado Pago, Culqi e Izipay (2) y el interruptor Habilitar (3)">

1. **Consulta integrada de CPE - Validador de documentos:** El **Client ID** y el **Client Secret (Clave)** que obtienes en el portal de SUNAT. Con ellos, el sistema consulta en SUNAT la validez de los comprobantes.
2. **Configuración de pagos:** Una pestaña por medio de pago en línea: **Yape**, **Mercado Pago**, **Culqi** e **Izipay**.
3. **Habilitar:** Actívalo y llena los datos que aparecen. Luego pulsa **Guardar**.

| Medio | Qué te pide |
|---|---|
| **Yape** | **Número de teléfono**, **Nombres y Apellidos** del titular y la imagen de tu código QR. |
| **Mercado Pago** | **Token público** y **Token de acceso (privado)**. |
| **Culqi** | **Public Key**, **Private Key**, **ID RSA** y **RSA Key**. |
| **Izipay** | **Usuario**, **Contraseña**, **Public Key** y **SHA256 Key**. |

Las claves te las entrega cada empresa de pagos. Se usan en los [links de pago](/docs/app/configuracion/empresa/link-de-pago) y en tu tienda virtual.

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**Subí mi logo y no sale en mis comprobantes.**
Revisa que lo subiste en **Logo (modo claro)** y pulsaste **Guardar**. Los comprobantes que ya emitiste conservan el logo anterior.

**No veo el campo Código de observación DIGEMID.**
Aparece en la tarjeta **Datos de la Empresa** cuando activas el giro **Farmacia** en [Giro de negocio](/docs/app/configuracion/empresa/giro-de-negocio).

**¿Dónde cambio cómo trabaja el sistema, como los permisos o el envío automático?**
En [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada).
