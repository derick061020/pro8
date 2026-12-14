---
title: Correo emisor por empresa
description: "Configuración de contraseñas de aplicación de Gmail/Google Workspace para el envío de comprobantes por correo."
sidebar_position: 3
---

# <i class="ti ti-mail"></i> Correo emisor por empresa

Para que las empresas registradas en Facturador Pro puedan enviar comprobantes por correo electrónico utilizando cuentas de Google (Gmail o Google Workspace), se debe configurar una **Contraseña de Aplicación** debido a las políticas de autenticación de dos pasos (2FA).

---

## 🔐 Generación de Contraseña de Aplicación en Google

1. Ingrese a la configuración de seguridad de su cuenta Google: **[myaccount.google.com/security](https://myaccount.google.com/security)**.
2. Asegúrese de tener activada la **Verificación en dos pasos**.

![Seguridad Google](img/correo_emisor_cliente_1.png)

3. En el buscador o en la sección de seguridad, ingrese a **Contraseñas de aplicaciones**.

![Contraseñas de aplicaciones](img/correo_emisor_cliente_2.png)
![Panel de contraseñas](img/correo_emisor_cliente_8.png)

4. En *Seleccionar app*, elija **Correo electrónico** (o *Personalizada*).

![Seleccionar aplicación](img/correo_emisor_cliente_7.png)

5. En *Dispositivo*, seleccione **Otra (nombre personalizado)** y escriba `Facturador Pro`:

![Nombre del dispositivo](img/correo_emisor_cliente_3.png)

6. Pulse **Generar**:

![Generar contraseña](img/correo_emisor_cliente_4.png)

7. Google mostrará una clave de 16 caracteres en un recuadro amarillo. Cópiela sin espacios.

![Copiar clave generada](img/correo_emisor_cliente_5.png)

---

## ⚙️ Configuración en el Panel Administrador

1. Ingrese al panel Administrador de Facturador Pro (`/login`).

![Panel Admin](img/correo_emisor_cliente_9.png)

2. Vaya a **Clientes / Empresas** y ubique la empresa que desea configurar.

![Listado de clientes](img/correo_emisor_cliente_10.png)

3. A la derecha de la fila, haga clic en el menú de acciones (`...`) y seleccione **Editar**.

![Editar cliente](img/correo_emisor_cliente_11.png)

4. En el formulario modal, ingrese a la pestaña **Configuración de correo**:

![Modal de configuración](img/correo_emisor_cliente_12.png)

5. Ingrese el correo remitente, servidor SMTP (`smtp.gmail.com`), puerto (`465` SSL o `587` TLS) y pegue la contraseña de aplicación generada en el campo **Contraseña**:

![Guardar contraseña](img/correo_emisor_cliente_13.png)

6. Pulse **Guardar** para aplicar la configuración.
