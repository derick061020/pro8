---
title: Manual técnico
description: "Guías para desarrolladores y administradores de servidor: instalar el facturador, actualizarlo, operar el servidor y Docker, configurar el sistema y resolver errores."
---

# <i class="ti ti-terminal-2"></i> Manual técnico

Este manual es para quienes **instalan, actualizan y mantienen** el facturador en un servidor: desarrolladores, soporte técnico y administradores de sistemas. Si buscas cómo usar el facturador en el día a día, revisa el [Manual del facturador](/docs/app).

¿Primera vez con un servidor del facturador? Empieza por [Cómo funciona el facturador por dentro](/docs/devs/arquitectura): qué contenedores hay, dónde están las bases de datos y los archivos, y qué tareas corren solas.

:::tip ¿Buscas algo puntual?

Usa el buscador (**Ctrl K**) y escribe el problema o la tarea, por ejemplo *inodes*, *backup* o *cambio de dominio*.

:::

---

## <i class="ti ti-rocket"></i> Instalar el facturador

- [Instalación con Docker en Linux](/docs/devs/despliegue/plataformas/docker-linux): la forma recomendada para producción.
- [Instalación en Windows](/docs/devs/despliegue/plataformas/windows) o [con Valet en Linux](/docs/devs/despliegue/plataformas/valet-linux): para un entorno local de desarrollo.
- [Instalar o actualizar el SSL](/docs/devs/despliegue/seguridad/instalar-ssl) y [SSL automático con Cloudflare](/docs/devs/despliegue/seguridad/ssl-cloudflare).

## <i class="ti ti-refresh"></i> Actualizar o mover el sistema

- [Actualizar o migrar el sistema](/docs/devs/despliegue/mantenimiento/actualizar-migrar): empieza aquí; te dice qué guía seguir según tu caso.
- [Migrar de Pro 7 a Pro 9](/docs/devs/despliegue/mantenimiento/migrar-sistema).
- [Migración de servidor con Docker](/docs/devs/despliegue/mantenimiento/migracion-server-docker) o [con respaldos SQL](/docs/devs/despliegue/mantenimiento/migracion).

## <i class="ti ti-server"></i> Operar el servidor

- [Conexión remota por SSH](/docs/devs/servidor/conexion-remota), [con PuTTY](/docs/devs/servidor/conexion-ssh-putty) o [con WinSCP](/docs/devs/servidor/conexion-winscp).
- [Iniciar los servicios Docker](/docs/devs/docker/iniciar-servicios), [generar copias de seguridad](/docs/devs/docker/generar-backup) y [restaurar la base de datos](/docs/devs/docker/restauracion-mysql).
- [Acceso a la base de datos](/docs/devs/base-de-datos/acceso-base-datos).
- [Revisión diaria del servidor](/docs/devs/servidor/monitoreo): contenedores, disco, memoria, logs, colas y SSL en cinco minutos.
- [Parámetros del archivo .env](/docs/devs/configuracion/archivo-env), [cambio de dominio](/docs/devs/configuracion/cambio-dominio) y [tareas programadas (cron)](/docs/devs/configuracion/tareas-programadas).

## <i class="ti ti-alert-triangle"></i> Algo dejó de funcionar

| Síntoma | Guía |
| --- | --- |
| *No space left on device* con disco libre | [Limpieza de inodes](/docs/devs/servidor/limpiar-inodes) |
| El disco está lleno | [Incrementar espacio en disco](/docs/devs/servidor/incrementar-espacio-disco) y [eliminar temporales](/docs/devs/servidor/eliminar-temporales) |
| Error 500 o pantalla en blanco | [Habilitar modo debug](/docs/devs/configuracion/habilitar-debug) para ver el error y [limpiar la caché de Laravel](/docs/devs/devops/limpiar-cache) |
| Errores de permisos en `storage` | [Permisos y propietarios de archivos](/docs/devs/servidor/permisos-archivos-servidor) |
| Los reportes no terminan de descargarse | [Descargas de reportes en cola](/docs/devs/devops/descargas-en-cola) |
| SUNAT no responde o tarda mucho | [Servidor alterno de SUNAT](/docs/devs/configuracion/servidor-alterno-sunat) |
| Los contenedores no levantan | [Errores de los contenedores](/docs/devs/errores-servidor/error-contenedores) |
| Falla `php artisan migrate` | [Error al ejecutar migraciones](/docs/devs/errores-servidor/error-migraciones) |
| El sistema va lento o se queda sin memoria | [Recursos del servidor](/docs/devs/servidor/recursos-servidor) y [recursos de PHP](/docs/devs/configuracion/incrementar-recursos-app) |

## <i class="ti ti-puzzle"></i> Más

- [Documentación de la API](/docs/api): integrar otros sistemas con el facturador.
- [Plantilla PDF personalizada](/docs/devs/custom/plantilla-pdf-personalizada).
- [Plugin de WooCommerce](/docs/devs/plugins/intro).
- [Publicar la app móvil en Google Play](/docs/devs/app-movil/proceso-de-creacion-de-aab-y-publicacion).
- [Configuración SSH para git.buho.la](/docs/devs/devops/ssh-git-buho-manual) y [repositorio espejo en GitLab](/docs/devs/devops/repositorio-espejo).
