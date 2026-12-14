<img src="icon_pro5.png" width="120">

# **Facturador PRO 9**

## Términos y condiciones del uso de este repositorio

1.- Este repositorio es de código abierto pero de acceso privado, se permite la distribución y/o modificaciones si se hace referencio a la casa matriz del desarrollo de este es software es [https://facturaloperu.com](https://facturaloperu.com)

2.- Esta sección de términos y condiciones no puede ser removida al compartir o distribuir el repositorio de alguna forma, de hacerlo, [https://facturaloperu.com](https://facturaloperu.com) se reserva el derecho de remover el acceso y limitar el uso a quien lo distribuya de esa forma o a quien se atribuya el desarrollo del mismo.

3.- Si desea distribuir el código fuente como propio, debe tener al menos un 30% de modificaciones en todo el código, y previamente debe validarse dicho % por [https://facturaloperu.com](https://facturaloperu.com)

4.- El uso del software a nivel funcional es marca blanca, sin embargo a nivel de distribución del código fuente, debe contener esta sección de términos y condiciones.

5.- [https://facturaloperu.com](https://facturaloperu.com) no se hace responsable por los daños o perjuicios del uso del código de este software cuando no ha sido distribuido directamente por [https://facturaloperu.com](https://facturaloperu.com)

## Aviso de seguridad: actualización de imágenes PHP (octubre 2026)

El 21 de octubre de 2026 PHP publicó una actualización urgente por dos vulnerabilidades críticas, **CVE-2026-109618** y **CVE-2026-109619** ("PHP2Shell"), que permiten ejecución remota de código sin autenticación. No existe mitigación por configuración; la única solución es actualizar PHP.

Las imágenes Docker del facturador se reconstruyeron sobre la imagen oficial `php:8.2.35-fpm-bookworm`, versión que corrige ambas vulnerabilidades:

| Servicio | Imagen anterior | Imagen nueva | Dockerfile |
|---|---|---|---|
| PHP-FPM (aplicación web) | `buhola/php-fpm:8.2.1` | `buhola/php-fpm:8.2.35` | `docker/php-fpm/Dockerfile` |
| Supervisor (colas) | `rash07/supervisor-php:8.2` | `buhola/supervisor-php:8.2.35` | `docker/supervisor/Dockerfile` |
| Scheduling (tareas programadas) | `buhola/scheduling:8.2.1` | `buhola/scheduling:8.2.35` | `docker/scheduling/Dockerfile` |

-   Se mantienen las mismas extensiones (pdo_mysql, mbstring, exif, pcntl, bcmath, gd, intl, soap, zip, curl, xml) y OPcache activado; el funcionamiento del facturador no cambia.
-   Cada Dockerfile valida la versión de PHP durante el build y falla si es menor a 8.2.35.

### Cambios que debe hacer en su servidor

1.  En su `docker-compose.yml`, reemplace las imágenes de los servicios de PHP-FPM, supervisor y scheduling por las de la columna "Imagen nueva".
2.  Descargue las imágenes y recree los contenedores:

    ```bash
    docker compose pull
    docker compose up -d
    ```

3.  Verifique la versión de PHP en cada contenedor (use los nombres de servicio de su `docker-compose.yml`):

    ```bash
    docker compose exec <servicio-fpm> php -v
    docker compose exec <servicio-supervisor> php -v
    docker compose exec <servicio-scheduling> php -v
    ```

    Los tres deben mostrar **PHP 8.2.35**. Si alguno muestra una versión anterior, ese servidor sigue expuesto.

Si construye las imágenes localmente, hágalo desde la raíz del repositorio:

```bash
docker build -t buhola/php-fpm:8.2.35 docker/php-fpm
docker build -t buhola/supervisor-php:8.2.35 docker/supervisor
docker build -t buhola/scheduling:8.2.35 docker/scheduling
```


## Manuales de Instalación

[Windows ](/docs/devs/despliegue/plataformas/windows "Clic")
<br>
[Docker - Linux](https://git.buho.la/-/snippets/79 "Clic")
<br>
[Linux - SSL](/docs/devs/despliegue/seguridad/instalar-ssl "Clic")
<br>
[Valet - Linux](/docs/devs/despliegue/plataformas/valet-linux "Clic")
<br>
[Linux - gestión externa de SSL](/docs/devs/despliegue/seguridad/gestion-externa-ssl "Clic")

### Scripts de instalación con Docker

Linux - Ubuntu 20 - 24 - Docker - SSL opcional<br>
[Guia](https://git.buho.la/-/snippets/12/ "Clic")<br>
[Script](https://git.buho.la/-/snippets/12/raw/main/newSSL.sh "Clic")<br>

### Manuales de actualización

-   Docker - Comandos manuales

[Con Docker](https://git.buho.la/-/snippets/79/raw/main/update_all.sh "Clic")
<br>

### Manuales de actualización de SSL gratuito

-   Docker

[SSL](/docs/devs/despliegue/seguridad/instalar-ssl "Clic") <br>

[Script](https://git.buho.la/-/snippets/13 "Clic") <br>

[SSL AUTOMATICO](/docs/devs/despliegue/seguridad/ssl-cloudflare "Clic") <br>

### Manuales de Usuario

[Manual de usuario](https://docs.google.com/document/d/1i7yKGy3rIvv9TrnwRWZifTuZMMnZ8dbWpqcjPZ3ClmE/edit "Clic")<br>
[Manual de Tareas Programadas](/docs/app/configuracion/tareas-programadas "Clic")<br>
[Manual de Cambio de Entorno (Usuario secundario)](/docs/app/informate/usuario-secundario-sol "Clic")<br>
[Configuración esencial para tu cuenta de facturación](/docs/app/empieza-aqui/primeros-pasos "Clic")

## API

[Descargar colección para Postman](https://drive.google.com/file/d/1JQctRCIZdC7K30JiizruKkPUaBSs_xml/view?usp=sharing "Clic")<br>
[Documentación de la API](/docs/api/tenant/introduccion "Clic")<br>

## Pruebas online

### Panel de administración

[URL](https://facturalo.pro "Clic")
<br>
Usuario: admin@gmail.com<br>
Contraseña: 123456

### Panel de cliente

[URL](https://empresa.pro8.uio.la/login "Clic")
<br>
Usuario: empresa@gmail.com<br>
Contraseña: empresa@gmail.com

## Manuales adicionales

### Conexión y Acceso SSH

Conexión remota al servidor: [Guía](/docs/devs/servidor/conexion-remota "Clic")<br>
Guía acceso SSH - Putty: [Guía](/docs/devs/servidor/conexion-ssh-putty "Clic")<br>
Conexión servidor WinSCP: [Guía](/docs/devs/servidor/conexion-winscp "Clic")<br>
Montar proyecto en /home: [Guía](/docs/devs/servidor/montar-proyecto-home "Clic")<br>

### Administración de Servidores

Guía incrementar espacio disco: [Guía](/docs/devs/servidor/incrementar-espacio-disco "Clic")<br>
Limpiar inodes: [Guía](/docs/devs/servidor/limpiar-inodes "Clic")<br>
Habilitar puertos en Google Cloud: [Manual](/docs/devs/servidor/habilitar-puertos "Clic")<br>
Migración de servidor con Docker: [Guía](/docs/devs/despliegue/mantenimiento/migracion-server-docker "Clic")<br>

### Docker y Contenedores

Iniciar servicios docker: [Guía](/docs/devs/docker/iniciar-servicios "Clic")<br>
Guía generar backup: [Guía](/docs/devs/docker/generar-backup "Clic")<br>
Restauración de Mysql en Docker: [Guía](/docs/devs/docker/restauracion-mysql "Clic")<br>

### Base de Datos

Guía acceso a base de datos: [Guía](/docs/devs/base-de-datos/acceso-base-datos "Clic")<br>
Cambiar contraseña root en MariaDB: [Guía](/docs/devs/base-de-datos/cambiar-contrasena-root "Clic")<br>
Cambio de estados desde base de datos: [Guía](/docs/devs/base-de-datos/ingreso-a-la-db "Clic")<br>

### Manipulación de Datos y Configuración

Documentación del archivo .ENV: [Guía](/docs/devs/configuracion/archivo-env "Clic")<br>
Habilitar modo debug: [Guía](/docs/devs/configuracion/habilitar-debug "Clic")<br>
Manual - Cambio de dominio: [Guía](/docs/devs/configuracion/cambio-dominio "Clic")<br>
Configuración servidor alterno SUNAT: [Guía](/docs/devs/configuracion/servidor-alterno-sunat "Clic")<br>
Configuración de API RUC/DNI (APIPERU): [Guía](/docs/devs/configuracion/configuracion-api "Clic")<br>
Configuración de tareas programadas (Crontab): [Guía](/docs/devs/configuracion/tareas-programadas "Clic")<br>
Configuración de correo emisor por cliente: [Guía](/docs/devs/configuracion/correo-emisor-cliente "Clic")<br>
Incrementar recursos - Servidor: [Guía](/docs/devs/servidor/recursos-servidor "Clic")<br>
Incrementar recursos - PHP / Aplicación: [Guía](/docs/devs/configuracion/incrementar-recursos-app "Clic")<br>
Linux - Eliminar temporales: [Guía](/docs/devs/servidor/eliminar-temporales "Clic")<br>
Linux - Eliminar archivos por extensión: [Guía](/docs/devs/servidor/eliminar-archivos-extension "Clic")<br>
Regeneración de comprobantes: [Guía](/docs/devs/configuracion/recreacion-documentos "Clic")<br>

### DevOps y Repositorios

Crear repositorio espejo (Mirror en GitLab): [Guía](/docs/devs/devops/repositorio-espejo "Clic")<br>
Configuración SSH para git.buho.la: [Guía](/docs/devs/devops/ssh-git-buho-manual "Clic")<br>
Limpiar caché de Laravel: [Guía](/docs/devs/devops/limpiar-cache "Clic")<br>

### Módulos del Facturador (App)

ICBPER en Punto de Venta (POS): [Guía](/docs/app/esenciales/ventas/pos/icbper "Clic")<br>

## Soporte

-   Use Issues como sistema de tickets para añadir sus sugerencias, problemas o inquietudes
-   Inconvenientes con facturación serán atendidos con prioridad
-   Una vez obtiene acceso al repositorio tendrá un año de vigencia, pasado el año debe renovar su contrato
-   Toda instalación es gestionada mediante los canales de Slack
-   Nuevas instalaciones o actualizaciones deben ser programadas y gestionadas, para ser ejecutada el mismo día debe haber un problema previo

## FacturaloPeru

[facturaloperu.com](http://facturaloperu.com "Clic")<br>
soporte@facturaloperu.com<br>
wsapp: 930 973 902<br>
