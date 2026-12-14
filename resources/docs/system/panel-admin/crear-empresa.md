---
title: Crear cliente
description: "Crea la empresa de un cliente para que empiece a facturar: datos principales, módulos, entorno de SUNAT y correo."
sidebar_position: 2
last_update: 2026-10-29
version: Pro 9 (v9.5)
---

# <i class="ti ti-building-plus"></i> Crear cliente

Cada cliente es una empresa con su propio sistema de facturación. Al crearlo, el sistema prepara su cuenta y su enlace de acceso.

La cantidad de clientes que puedes crear depende de tu plan de reseller. Si compraste el código fuente, no tienes límite.

### Antes de empezar

Ten a la mano:

- El **RUC** y la **razón social** de la empresa.
- Un **plan** creado para asignarle (ver [Planes](/docs/admin/panel-admin/planes)).
- Si la empresa va a emitir comprobantes reales: su **usuario secundario SOL** y su **certificado digital** (.pfx) con su contraseña.

---

## <i class="ti ti-square-plus"></i> 1. Abre el formulario

Entra a **Dashboard**. En la barra **Listado de Clientes**, haz clic en **Nuevo**. Se abre la ventana **Nuevo Cliente**.

<img class="only-light" src="img/crear-empresa-boton-nuevo.png" alt="Barra Listado de Clientes del dashboard con el botón Nuevo resaltado">
<img class="only-dark" src="img/crear-empresa-boton-nuevo-dark.png" alt="Barra Listado de Clientes del dashboard con el botón Nuevo resaltado">

:::note Nota
Si llegaste al máximo de clientes de tu plan, el botón cambia por el mensaje **Clientes máximos creados** y no te deja crear más.
:::

---

## <i class="ti ti-id"></i> 2. Datos principales

Completa los datos de la empresa. En el ejemplo se crea **Inversiones Sol del Sur S.A.C.**

<img class="only-light" src="img/crear-empresa-datos-principales.png" alt="Formulario Nuevo Cliente con los datos de Inversiones Sol del Sur S.A.C. y los campos numerados del 1 al 11, desde RUC hasta Régimen NRUS">
<img class="only-dark" src="img/crear-empresa-datos-principales-dark.png" alt="Formulario Nuevo Cliente con los datos de Inversiones Sol del Sur S.A.C. y los campos numerados del 1 al 11, desde RUC hasta Régimen NRUS">

1. **RUC:** Escribe los 11 dígitos (por ejemplo, `20607654321`) y pulsa **SUNAT** para traer la razón social.
2. **Nombre de la Empresa:** Se llena solo al pulsar **SUNAT**. También puedes escribirlo.
3. **Nombre de Subdominio:** Es la dirección web de tu cliente. Usa solo letras y números, sin espacios, tildes, ñ ni símbolos. Por ejemplo, `soldelsur`.
4. **Correo de Acceso:** Es el usuario con el que tu cliente entra al sistema. Puede ser un correo real o inventado, porque no se le envía ningún mensaje.
5. **Contraseña:** Mínimo 6 caracteres. Si junto al campo ves el ícono **ⓘ**, también debe tener una mayúscula, una minúscula, un número y un símbolo.
6. **Plan:** Elige el plan de la empresa. Al elegirlo aparecen **Precio** y **Periodo**.
7. **Perfil:**
   - **Administrador:** acceso completo al sistema.
   - **Listar Documentos:** el usuario solo ve el listado de comprobantes y no puede emitir desde el sistema. Úsalo cuando la empresa emite desde otro sistema conectado.
8. **Precio:** Lo que le cobras a tu cliente. Se llena con el precio del plan; por ejemplo, S/ 59.00.
9. **Periodo:** Cada cuánto le cobras; por ejemplo, **Mensual**.
10. **Limitar emisión de documentos:** Si la marcas, la empresa no podrá emitir más comprobantes de los que permite su plan.
11. **Régimen NRUS:** Actívalo si la empresa está en el NRUS (Nuevo Régimen Único Simplificado, el régimen de SUNAT para pequeños negocios). El sistema pide un plan de hasta S/ 8000 de ventas al mes y 1 sucursal. Si el plan no cumple, aparece un aviso en rojo.

:::warning Advertencia
Revisa bien el RUC, el nombre, el subdominio y el correo antes de guardar. Después no se pueden cambiar desde **Editar**.
:::

:::note Nota
Si el plan tiene un tope de mensajes de WhatsApp, aparece el campo **Límite de mensajes de WhatsApp para este cliente**. Déjalo vacío para usar el límite del plan.
:::

### Información de contacto

Son datos para que tú te comuniques con tu cliente. Son opcionales.

- **Nombre del cliente:** La persona a cargo; por ejemplo, Rosa Quispe Mamani.
- **Correo de contacto:** Su correo para coordinar contigo.
- **Número de WhatsApp:** Solo números; por ejemplo, `987654321`.

---

## <i class="ti ti-apps"></i> 3. Módulos

Haz clic en **Módulos** para abrir la sección. Aquí eliges qué menús verá tu cliente.

<img class="only-light" src="img/crear-empresa-modulos.png" alt="Sección Módulos del formulario Nuevo Cliente con el giro Restaurante elegido, los árboles Habilitar módulos y Habilitar apps y la casilla de listas de precios, numerados del 1 al 4">
<img class="only-dark" src="img/crear-empresa-modulos-dark.png" alt="Sección Módulos del formulario Nuevo Cliente con el giro Restaurante elegido, los árboles Habilitar módulos y Habilitar apps y la casilla de listas de precios, numerados del 1 al 4">

1. **Giro de negocio (opcional):** Marca de una vez los módulos de un rubro; por ejemplo, **Restaurante**. **Completo** marca todos. Los giros se configuran en [Giros de negocio](/docs/admin/panel-admin/giros-de-negocio).
2. **Habilitar módulos:** Menús del sistema. Pulsa la flecha para ver las opciones de cada menú.
3. **Habilitar apps:** Funciones adicionales, como **Ecommerce**, **Restaurante** u **Hoteles**.
4. **Habilitar multiples listas de precios por producto:** Márcala si tu cliente vende un mismo producto a distintos precios.

:::tip Consejo
Ajusta los módulos a lo que incluye cada plan. Por ejemplo, si tu plan más básico no incluye compras, desmarca **Compras**.
:::

:::note Nota
Con **Régimen NRUS** activo, algunos módulos llevan la etiqueta **No Recomendado**. Puedes activarlos, pero no están probados con ese régimen.
:::

---

## <i class="ti ti-server"></i> 4. Entorno del sistema

Haz clic en **Entorno del sistema**. Aquí defines si la empresa emite comprobantes de prueba o reales:

- **Demo:** entorno de prueba. Los comprobantes no se envían a SUNAT y no tienen validez.
- **Producción:** entorno real. Los comprobantes se envían a SUNAT y son válidos.

<img class="only-light" src="img/crear-empresa-entorno.png" alt="Sección Entorno del sistema con SOAP Tipo Producción y los campos de usuario secundario SUNAT y certificado digital numerados del 1 al 6">
<img class="only-dark" src="img/crear-empresa-entorno-dark.png" alt="Sección Entorno del sistema con SOAP Tipo Producción y los campos de usuario secundario SUNAT y certificado digital numerados del 1 al 6">

1. **SOAP Envio:** A quién se envían los comprobantes:
   - **Sunat:** directamente a SUNAT.
   - **Ose:** a un OSE (Operador de Servicios Electrónicos), una empresa autorizada por SUNAT para validar comprobantes. Al elegirlo aparece **SOAP Url**: escribe la dirección que te dio el OSE.
2. **SOAP Tipo:** Elige **Demo** o **Producción**.
3. **SOAP Usuario:** Usuario secundario SOL de la empresa, escrito como RUC + usuario. Por ejemplo, `20607654321FACTURA1`. Es obligatorio en **Producción**.
4. **SOAP Password:** Contraseña de ese usuario secundario SOL.
5. **Contraseña certificado:** Contraseña del certificado digital.
6. **Certificado digital (.pfx):** Pulsa **Seleccionar un archivo (.pfx)** y elige el certificado. Al cargarlo verás su nombre debajo del botón.

El **usuario secundario SOL** es un usuario que la empresa crea en SUNAT Operaciones en Línea (SOL) para que el sistema envíe sus comprobantes.

:::note Nota
Si eliges **Ose** y **Demo**, aparece la casilla **Ingresar Usuario** para escribir las credenciales de prueba.
:::

:::warning Advertencia
Si tu cliente quiere probar el sistema, crea la empresa en **Demo** con un RUC inventado de 11 dígitos. Si usas su RUC real, sus pruebas (productos, inventario, reportes) quedan guardadas al pasar a **Producción** y no se pueden borrar.
:::

:::warning Advertencia
El usuario SOL y el certificado dan acceso a la facturación de la empresa. Pídeselos a tu cliente por un canal privado y no los compartas con nadie.
:::

---

## <i class="ti ti-mail"></i> 5. Configuracion de correo

Haz clic en **Configuracion de correo**. Con estos datos tu cliente puede enviar sus comprobantes por correo. Si ya configuraste un correo general en [Configuración › Configuración de Correo (SMTP)](/docs/admin/panel-admin/configuracion/notificaciones#1-correo), los campos vienen llenos.

<img class="only-light" src="img/crear-empresa-correo.png" alt="Sección Configuracion de correo con los datos SMTP de Gmail numerados del 1 al 6, la casilla para permitir el cambio a producción (7) y el botón Guardar (8)">
<img class="only-dark" src="img/crear-empresa-correo-dark.png" alt="Sección Configuracion de correo con los datos SMTP de Gmail numerados del 1 al 6, la casilla para permitir el cambio a producción (7) y el botón Guardar (8)">

1. **Dirección del host de correo:** Servidor de salida del correo; por ejemplo, `smtp.gmail.com`.
2. **Puerto del host de correo:** Por ejemplo, `465` con SSL o `587` con TLS.
3. **Nombre de usuario de correo:** El correo que envía los comprobantes; por ejemplo, `comprobantes@soldelsur.pe`.
4. **Contraseña del usuario de correo:** La contraseña de ese correo.
5. **Encriptación de correo:** **SSL**, **TLS** o **Ninguna**, según tu proveedor.
6. **Ver manual** abre una guía de configuración. **Hacer prueba** envía un correo de prueba para comprobar los datos.
7. **¿ Permitir a la empresa cambiar la configuración de producción ?:** Viene marcada. Así tu cliente puede pasar de **Demo** a **Producción** desde su propia cuenta. Desmárcala si prefieres hacerlo tú.
8. **Guardar:** Crea la empresa.

:::tip Consejo
Con Gmail u Outlook usa una **contraseña de aplicación**, no la contraseña normal del correo. Encuentra los pasos en [Configuración de Correo (SMTP)](/docs/admin/panel-admin/configuracion/notificaciones#1-correo).
:::

Al pulsar **Guardar** verás el mensaje **Creando base de datos...** Espera unos segundos sin cerrar la ventana. Al terminar, la empresa aparece en el **Listado de Clientes**.

---

## <i class="ti ti-key"></i> 6. Entrega el acceso a tu cliente

Envía a tu cliente estos tres datos:

- **Enlace de acceso:** el que aparece en la columna **Hostname** del [Listado de Clientes](/docs/admin/panel-admin/dashboard#3-listado-de-clientes).
- **Correo de Acceso.**
- **Contraseña.**

:::warning Advertencia
Envía la contraseña por un canal privado y pide a tu cliente que la cambie la primera vez que entre. Si luego usas **Restablecer contraseña**, la nueva contraseña será su RUC, que es fácil de adivinar: pídele que la cambie de inmediato (ver [Restablecer contraseña](/docs/admin/panel-admin/dashboard#restablecer-contrasena)).
:::
