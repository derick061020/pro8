---
title: BuhoPrinter en tablet o celular Android
sidebar_label: BuhoPrinter en Android
description: "Instala BuhoPrinter en tu tablet o celular Android, agrega tu ticketera por USB, Bluetooth o red, y conéctala con el facturador para imprimir solo."
sidebar_position: 11
last_update: 2026-11-26
version: Pro 9 (v9.5)
---

# <i class="ti ti-device-tablet"></i> BuhoPrinter en tablet o celular Android

Con **BuhoPrinter para Android**, el facturador abierto en tu tablet o celular imprime solo en tu ticketera: sin elegir la impresora cada vez. Funciona con ticketeras **USB**, **Bluetooth** y **de red** (Wi‑Fi o cable), y con la impresora integrada de los POS **iMin**.

:::note Antes de empezar
- Una tablet o celular **Android** con internet.
- La ticketera **encendida**. Si es Bluetooth, **emparejada** con el equipo; si es de red, conectada al **mismo Wi‑Fi** que el equipo.
- Un usuario **administrador** del facturador.
- Haz todo **desde el mismo equipo** donde instalas BuhoPrinter, y abre el facturador en **Chrome**.
:::

---

## <i class="ti ti-download"></i> 1. Descarga e instala la app

1. Desde el equipo Android, descarga [BuhoPrinter para Android (BuhoPrinter-0.1.5.apk)](https://drive.google.com/file/d/1q-ds_ymTVD1r84kbNwL-uqvvkfJ1lQ7a/view?usp=drive_link). Google Drive avisa que no puede revisar el archivo: toca **Descargar de todos modos**.
2. Abre el archivo descargado y toca **Instalar**.
3. Si Android no te deja, te lleva a sus ajustes: activa **Permitir de esta fuente** para Chrome o para tu app de archivos, vuelve y toca **Instalar**.

Si un enlace no abre, encuentras los instaladores en [descargas.buho.cloud](https://descargas.buho.cloud/).

---

## <i class="ti ti-player-play"></i> 2. Puesta en marcha

Abre **BuhoPrinter**. La primera pantalla, **Puesta en marcha**, tiene lo que necesita para funcionar. Hazlo en este orden:

1. **Estado del servicio:** Toca **Iniciar servicio**. Cuando está listo, dice **Activo**, con su dirección (por ejemplo, `https://127.0.0.1:8181`) y la versión.
2. **Instalar el certificado:** Sin él, Chrome bloquea la conexión con BuhoPrinter. Toca **Instalar**: la app guarda el archivo `buhoprinter-ca.crt` en **Descargas** y te explica cómo instalarlo desde los Ajustes de Android:
   1. Toca **Abrir Ajustes**.
   2. Entra en **Más ajustes de seguridad** (o **Cifrado y credenciales**).
   3. Toca **Instalar un certificado** y elige **Certificado de CA**.
   4. Toca **Instalar de todos modos**. Si lo pide, escribe el PIN del equipo.
   5. Elige `buhoprinter-ca.crt` en **Descargas**.

   Al volver a BuhoPrinter verás *"Certificado instalado: el navegador confía en BuhoPrinter."* Si no encuentras la opción, busca **certificado** en los Ajustes.
3. **Notificaciones:** Toca **Permitir**. Así te avisa si un ticket no se pudo imprimir.
4. **Batería:** Toca **Permitir** para quitarle la restricción de batería. Con el ahorro de batería activo, Android puede detener el servicio y el POS deja de imprimir.

:::tip Consejo
BuhoPrinter se queda funcionando en segundo plano. Si en algún momento dice *"Detenido. El POS no puede imprimir hasta que lo inicies."*, toca **Iniciar servicio**.
:::

---

## <i class="ti ti-printer"></i> 3. Agrega tu ticketera

En **Impresoras**, toca **Agregar impresora** y completa:

| Campo | Qué poner |
|---|---|
| **Nombre** | Cómo la reconoces; por ejemplo, **Caja** o **Cocina**. Es el nombre que verás en el facturador al elegir la impresora. |
| **Conexión** | **USB**, **Bluetooth** o **Red (Wi‑Fi o cable)**. |
| **Ancho del papel** | **58 mm** u **80 mm**, según tu rollo. |
| **Cortar el papel al terminar** | Actívalo si tu ticketera tiene cortador. |
| **Velocidad de envío** | Deja **Rápida**. Si algún ticket sale con letras y símbolos sueltos, baja a **Normal** o **Segura (impresoras lentas)**. |
| **Impresora predeterminada** | Actívalo en la que más usas: imprime ahí cuando el facturador no indica otra. |

Según la conexión:

- **USB:** Conecta la ticketera al equipo (con un adaptador **OTG** si hace falta), toca **Actualizar** y elígela en **Impresora conectada**. Android te pide permiso para usarla: acéptalo.
- **Bluetooth:** Elígela en **Impresora emparejada**. Si no aparece, emparéjala primero en **Ajustes → Bluetooth** y toca **Actualizar**. Si lo pide, toca **Permitir Bluetooth**.
- **Red:** Escribe la **Dirección IP de la impresora** (por ejemplo, `192.168.1.100`) y el **Puerto**. En la mayoría de ticketeras de red el puerto es **9100**.

Toca **Guardar** y luego **Imprimir prueba**. Debe salir un ticket que dice *"Si lees esto, la impresora… está lista para el POS."*

Para cambiar o borrar una impresora, ábrela y toca **Editar** o **Eliminar**.

---

## <i class="ti ti-plug-connected"></i> 4. Conéctala con el facturador

En el **mismo equipo**, abre el facturador en **Chrome** e inicia sesión.

1. Haz clic en **Configuración y más**, luego en **Configuraciones Globales** y, en la sección **Empresa**, elige **Avanzado**.
2. Abre la pestaña **BuhoPrinter**.
3. Activa **Activar impresión con BuhoPrinter**.

El sistema encuentra BuhoPrinter y trae las impresoras que agregaste en la app. Verás *"BuhoPrinter conectado. Impresoras actualizadas."* y el estado en **verde**.

Después elige qué imprime cada impresora, igual que en una computadora: [boletas y facturas en el POS](/docs/app/configuracion/buhoprinter#boletas-y-facturas-punto-de-venta-y-nuevo-comprobante) y, si tienes restaurante, [comandas y precuentas](/docs/app/configuracion/buhoprinter#comandas-y-precuentas-del-restaurante-mozo).

:::warning Si el estado sale en rojo
Revisa que BuhoPrinter diga **Activo** en la app y que el certificado esté instalado (paso 2). Luego pulsa **Verificar y actualizar**.
:::

---

## <i class="ti ti-help-circle"></i> Si algo no funciona

| Qué pasa | Qué hacer |
|---|---|
| El facturador no encuentra BuhoPrinter | Abre la app: el servicio debe decir **Activo** y el certificado debe estar instalado. El facturador tiene que estar abierto en **Chrome**, en ese mismo equipo. |
| Deja de imprimir después de un rato | Quita la restricción de batería en **Puesta en marcha** y revisa que el servicio siga **Activo**. |
| *"Falta el permiso USB"* | Abre BuhoPrinter y acepta el acceso a la impresora cuando Android lo pida. |
| *"Falta el permiso de Bluetooth"* | Abre BuhoPrinter y toca **Permitir Bluetooth**. |
| *"El Bluetooth está apagado"* | Enciende el Bluetooth del equipo. |
| No se conecta por Bluetooth o por red | Revisa que la ticketera esté encendida y cerca, o en la misma red Wi‑Fi que el equipo. En red, confirma la IP y el puerto. |
| El ticket sale con letras y símbolos sueltos | Edita la impresora y baja la **Velocidad de envío** a **Normal** o **Segura**. |

Para ver qué pasó con cada impresión, toca **Ver registro** en la app. Desde ahí puedes **Compartir** el registro con soporte.

---

## <i class="ti ti-arrow-right"></i> Sigue con

- [Configura BuhoPrinter en Windows o Mac](/docs/app/configuracion/buhoprinter)
