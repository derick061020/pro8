---
title: Limpiar la caché de Laravel
description: "Comandos artisan para purgar configuración, vistas, rutas y caché de optimización de la aplicación."
sidebar_position: 2
---

# <i class="ti ti-eraser"></i> Limpiar la caché de Laravel

Cuando se aplican cambios en variables de entorno, plantillas Blade o código PHP y el sistema no los refleja de inmediato, es indispensable ejecutar la purga completa de cachés.

---

## 🚀 Limpieza en Entornos Docker

1. Conéctese al servidor vía SSH.
2. Identifique el contenedor PHP-FPM con `docker ps`.
3. Ingrese a la consola del contenedor:

   ```bash
   docker exec -ti [nombre_contenedor_fpm] bash
   ```

4. Ejecute la cadena integral de limpieza:

   ```bash
   php artisan config:clear
   php artisan cache:clear
   php artisan view:clear
   php artisan route:clear
   php artisan optimize:clear
   ```

5. Si está en entorno de producción y no requiere modo debug, regenere la caché optimizada:

   ```bash
   php artisan config:cache
   php artisan route:cache
   ```

---

## ⚡ Limpieza en Servidores Locales / LAMP

En entornos nativos ejecute directamente desde la raíz del proyecto:

```bash
php artisan optimize:clear
```
