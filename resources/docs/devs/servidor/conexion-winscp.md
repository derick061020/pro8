---
title: Conexión con WinSCP
description: "Administración gráfica de archivos, copias de seguridad de storage y transferencia vía SFTP con WinSCP."
sidebar_position: 3
---

# <i class="ti ti-folders"></i> Conexión con WinSCP

WinSCP permite conectarse mediante SFTP/SCP para transferir archivos, realizar descargas de almacenamiento (`storage/app`) y gestionar directorios del sistema de forma visual.

---

## 🚀 Conexión Paso a Paso

1. Inicie la aplicación **WinSCP**.

2. En la ventana de inicio de sesión, complete los siguientes parámetros:
   - **Protocolo de archivo:** SFTP
   - **Nombre del servidor (Hostname):** IP pública del servidor.
   - **Número de puerto:** `22`
   - **Nombre de usuario:** `ubuntu` o el usuario asignado.
   - **Contraseña:** Si no utiliza contraseña, configure la llave privada.

![Ventana de Login WinSCP](img/wincsp_1.png)

3. Para cargar la clave privada:
   - Haga clic en el botón **Avanzado (Advanced)**.
   - En el menú lateral izquierdo seleccione **SSH > Autenticación (Authentication)**.
   - En el campo **Archivo de clave privada (Private Key File)** seleccione su archivo `.ppk`.
   - Pulse **Aceptar** y luego el botón **Conectar (Login)**.

![Autenticación con Clave Privada](img/wincsp_2.png)

4. Si aparece el diálogo de validación de host, pulse **Sí** para continuar.

![Confirmación de Host Key](img/wincsp_3.png)

5. Se abrirá el explorador dual con sus archivos locales a la izquierda y el árbol de directorios del servidor a la derecha:

![Explorador remoto WinSCP](img/wincsp_4.png)

6. Navegue hacia el directorio raíz de la aplicación (por ejemplo `/root/facturadorpro3/` o `/home/usuario/pro9/`).

![Directorio del proyecto](img/wincsp_5.png)

---

## 📁 Gestión de Archivos en `storage/app`

### Realizar Backup de Archivos del Facturador
Dentro de su proyecto, navegue a `storage/app`, donde encontrará las siguientes carpetas críticas:
- **`certificates/`:** Almacena los certificados digitales (.pfx, .pem) de las empresas.
- **`public/`:** Almacena logotipos, firmas e imágenes cargadas.
- **`tenancy/tenants/`:** Almacena los subdirectorios individuales de cada empresa registrada, conteniendo los XML, CDR y PDF generados.

### Localizar la Carpeta de un Tenant Específico
Diríjase a `storage/app/tenancy/tenants/`:
- Identifique la carpeta correspondiente a la empresa, cuyo formato suele ser `tenancy_[identificador_cliente]`.

![Carpetas de Tenants](img/wincsp_6.png)

- Al ingresar a la carpeta del tenant, visualizará las subcarpetas organizadas por tipo de comprobante (`invoice`, `sale_note`, `dispatch`, etc.).

![Carpetas de Comprobantes](img/wincsp_7.png)
