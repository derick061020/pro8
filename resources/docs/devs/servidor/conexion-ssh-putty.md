---
title: Conexión SSH con PuTTY
description: "Guía paso a paso para autenticarse en su servidor remoto usando el cliente SSH PuTTY."
sidebar_position: 2
---

# <i class="ti ti-key"></i> Conexión SSH con PuTTY

Siga este procedimiento paso a paso para acceder a la terminal de su servidor utilizando PuTTY:

---

## Pasos para la Conexión

1. Abra **PuTTY** e ingrese el usuario y la dirección IP pública de su servidor en el campo **Host Name**:

   ```text
   ubuntu@192.168.0.1
   ```

![Ingreso de Host en PuTTY](img/conexion_putyy_1.jpg)

2. En el menú de categorías del panel izquierdo, navegue hacia: **Connection > SSH > Auth**.

![Sección Auth en PuTTY](img/conexion_auth.jpg)

3. En el apartado **Credentials**, haga clic en el botón **Browse...** y seleccione el archivo `.ppk` con la llave privada de su servidor. Luego pulse **Open**.

![Cargar llave privada](img/save_ssh_open.jpg)

4. Si es la primera vez que se conecta al servidor, PuTTY mostrará una alerta de verificación de clave de host (*Host Key*). Seleccione **Accept** o pulse según corresponda para registrar la clave.

![Verificación de Host](img/select_no.png)

5. Se abrirá la sesión interactiva y habrá accedido exitosamente a la línea de comandos de su servidor.

![Acceso exitoso al servidor](img/acceso_servidor_1.png)
