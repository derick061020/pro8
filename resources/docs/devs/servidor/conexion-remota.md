---
title: Conexión remota al servidor (SSH)
description: "Guía de requisitos y conexión remota a instancias de servidor mediante clave SSH y PuTTY."
sidebar_position: 1
---

# <i class="ti ti-terminal-2"></i> Conexión remota al servidor (SSH)

Para conectarse vía remota a su servidor debe disponer de los siguientes datos de acceso:

1. **Clave SSH:** Archivo con extensión `.pem`, `.ppk` u otro formato de clave privada.
2. **IP del servidor:** Dirección IP pública (o dominio apuntado).
3. **Usuario SSH:** Comúnmente `ubuntu`, `root` o usuario personalizado, junto con contraseña si aplica.

---

## Conexión vía PuTTY (.ppk)

Si no posee el programa instalado, puede descargarlo desde su sitio oficial: **[putty.org](https://www.putty.org/)**.

### Configuración de la Sesión

1. Inicie el programa PuTTY. Se mostrará la ventana principal de configuración:

![Configuración PuTTY](img/putty_config.jpg)

2. En el campo **Host Name (or IP address)** ingrese la IP de su servidor o el formato `usuario@ip`, por ejemplo:

   ```text
   ubuntu@192.168.1.1
   ```

3. En el campo **Saved Sessions** asigne un nombre descriptivo para guardar la sesión.

4. Para vincular su llave privada SSH, despliegue en el menú lateral izquierdo: **Connection > SSH > Auth**.

![Autenticación SSH](img/conexion_auth.jpg)

5. Seleccione **Credentials**, ubique el botón **Browse** y busque el archivo `.ppk` de su clave privada.

![Seleccionar clave SSH](img/clave_ssh.jpg)

6. Regrese a la categoría **Session** y pulse **Save** para conservar los parámetros configurados.

![Guardar sesión en PuTTY](img/save_ssh.jpg)

7. Pulse **Open** para iniciar la consola interactiva. Si configuró el usuario previamente, se autenticará automáticamente; de lo contrario, ingrese el nombre de usuario y contraseña cuando se solicite.

:::tip Nota sobre contraseñas en terminal
En consolas Linux, los caracteres de contraseña no se imprimen en pantalla al escribirse. Escriba la contraseña con normalidad y presione `Enter`.
:::

---

## Conexión vía WinSCP (.ppk / .pem)

Para la administración gráfica y transferencia de archivos entre su máquina y el servidor, puede descargar **[WinSCP](https://winscp.net/eng/download.php)**.

---

## Conexión vía Consola / Terminal

En entornos Linux o macOS, o utilizando Git Bash en Windows ([git-scm.com](https://git-scm.com/download/win)), puede conectarse directamente con el comando nativo:

```bash
ssh -i /ruta/a/tu/llave.pem usuario@ip_del_servidor
```
