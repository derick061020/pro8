---
title: Configuración de APIPERU.DEV
description: "Integración del token de consulta masiva y en línea de RUC y DNI con APIPERU.DEV."
sidebar_position: 4
---

# <i class="ti ti-id"></i> Configuración de APIPERU.DEV

La integración con **APIPERU.DEV** permite autocompletar la razón social, dirección fiscal y estado del contribuyente desde SUNAT al ingresar un número de RUC, así como los nombres y apellidos desde RENIEC al ingresar un DNI.

---

## 🔑 Obtención del Token

1. Regístrese en la plataforma oficial: **[apiperu.dev](https://apiperu.dev)**.
2. Confirme su cuenta mediante el enlace enviado a su correo electrónico.
3. Inicie sesión en el panel y copie su **Token API** generado.

---

## 🐳 Configuración en Entornos Docker

1. Conéctese vía SSH al servidor y navegue al directorio del proyecto.
2. Edite el archivo `.env`:

   ```bash
   nano .env
   ```

3. Configure los parámetros de API:

   ```ini
   API_SERVICE_URL=https://apiperu.dev
   API_SERVICE_TOKEN=tu_token_obtenido_aqui
   ```

4. Guarde los cambios (`Ctrl + O`, `Enter`, `Ctrl + X`).
5. Ingrese al contenedor PHP-FPM:

   ```bash
   docker exec -ti [nombre_contenedor_fpm] bash
   ```

6. Limpie y recargue la configuración de Laravel:

   ```bash
   php artisan config:clear
   php artisan config:cache
   exit
   ```

---

## 🌐 Configuración en Entornos LAMP / Natively Hosted

1. Navegue al directorio de instalación en `/var/www/html/pro9/`.
2. Actualice `API_SERVICE_TOKEN` en el archivo `.env`.
3. Ejecute como usuario de la aplicación o `www-data`:

   ```bash
   php artisan config:clear
   php artisan config:cache
   ```

4. Pruebe la consulta directa desde el formulario de **Nuevo Cliente** en el facturador.
