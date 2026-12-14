<?php

namespace App\Support;

/**
 * Versión de la API que consumen las apps (Buho app).
 *
 * LEVEL es un entero que se sube SOLO cuando cambia algo de la API que la app
 * usa o puede usar (endpoint nuevo, campo obligatorio, cambio de formato). La
 * app trae su propio mínimo (MIN_API_LEVEL en src/config/api-version.ts) y
 * bloquea el ingreso si el servidor reporta un nivel menor, o si no tiene
 * GET /api/version (servidor anterior a este control).
 *
 * Es constante y no config/BD a propósito: describe lo que trae este código,
 * así que viaja con él en cada deploy, sin config:cache ni migraciones.
 *
 * Orden al subir el mínimo de la app: primero actualizar los servidores, luego
 * publicar la app (la tienda la actualiza sola y bloquearía a los atrasados).
 *
 * Historial:
 *   1: GET /api/version y cabecera X-Api-Level (inicio del control).
 */
final class ApiVersion
{
    const LEVEL = 1;

    // Informativo: se muestra en la pantalla de bloqueo de la app
    const VERSION = 'v9.5';
}
