---
title: Habilitar el modo debug
description: "Activación del modo de depuración detallada (APP_DEBUG=true) en entornos Docker y servidores locales."
sidebar_position: 9
---

# <i class="ti ti-bug"></i> Habilitar el modo debug

El modo de depuración permite visualizar el rastreo de excepciones (*stack trace*), errores de sintaxis y consultas fallidas de base de datos durante el desarrollo o diagnóstico del sistema.

---

## 🛠️ Procedimiento de Activación

1. Conéctese al servidor vía SSH.
2. Navegue al directorio raíz del facturador (ejemplo: `/root/pro9` o `/home/ubuntu/facturador`).
3. Abra el archivo `.env` en su editor de preferencia:

   ```bash
   nano .env
   ```

![Edición de archivo .env](img/habilitar_debug_1.png)

4. Localice la variable `APP_DEBUG` y cambie su valor a `true`:

   ```ini
   APP_DEBUG=true
   ```

![Cambio de APP_DEBUG](img/habilitar_debug_2.png)

5. Guarde los cambios (`Ctrl + O`, `Enter` y `Ctrl + X` en Nano).

6. Si ejecuta con Docker, ingrese al contenedor FPM para limpiar la caché:

   ```bash
   docker exec -ti [nombre_contenedor_fpm] bash
   ```

![Acceso a contenedor FPM](img/habilitar_debug_3.png)

7. Ejecute los comandos de limpieza de caché de Laravel:

   ```bash
   php artisan config:clear
   php artisan cache:clear
   ```

:::warning Desactivar en Producción
Una vez resuelto el problema o finalizadas las pruebas, recuerde volver a establecer `APP_DEBUG=false` y ejecutar `php artisan config:cache` para proteger la información confidencial de su servidor.
:::
