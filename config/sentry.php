<?php

/*
|--------------------------------------------------------------------------
| Monitoreo de errores (GlitchTip, compatible con el SDK de Sentry)
|--------------------------------------------------------------------------
|
| Sin SENTRY_LARAVEL_DSN el envío queda apagado (local, tests). Las claves que
| no se ponen aquí toman el valor por defecto del paquete (breadcrumbs, tracing).
| La clasificación (producto, nivel, severidad, módulo, tenant) se hace en
| App\Support\ErrorMonitor\ErrorClassifier y sus reglas están en
| config/error_monitor.php.
|
*/

return [

    'dsn' => env('SENTRY_LARAVEL_DSN', env('SENTRY_DSN')),

    // Versión desplegada (commit o tag): permite ver en qué despliegue aparece un error.
    'release' => env('SENTRY_RELEASE'),

    // production / beta / local
    'environment' => env('SENTRY_ENVIRONMENT', env('APP_ENV')),

    // Instalación: identifica el servidor dentro del proyecto del producto.
    'server_name' => env('SENTRY_SERVER_NAME', gethostname() ?: null),

    'sample_rate' => env('SENTRY_SAMPLE_RATE') === null ? 1.0 : (float) env('SENTRY_SAMPLE_RATE'),

    // Rendimiento (Performance): fracción de peticiones/jobs medidos. Vacío = apagado.
    // En producción usar una muestra pequeña (0.05); en beta puede ser 1.0.
    'traces_sample_rate' => env('SENTRY_TRACES_SAMPLE_RATE') === null ? null : (float) env('SENTRY_TRACES_SAMPLE_RATE'),

    // Rutas que no se miden (pings de salud, polling).
    'ignore_transactions' => [
        '/up',
        '/^\/(horizon|telescope|_debugbar)(\/|$)/',
    ],

    // Logs: además hay que añadir el canal sentry_logs al stack (LOG_STACK=daily,sentry_logs).
    'enable_logs' => (bool) env('SENTRY_ENABLE_LOGS', false),
    'logs_channel_level' => env('SENTRY_LOG_LEVEL', 'warning'),

    // No enviar IPs, cookies ni cuerpos de petición.
    'send_default_pii' => false,

    // Callables estáticos (no closures) para que funcionen con config:cache.
    'before_send' => [App\Support\ErrorMonitor\ErrorClassifier::class, 'beforeSend'],
    'before_send_transaction' => [App\Support\ErrorMonitor\ErrorClassifier::class, 'beforeSendTransaction'],
    'before_send_log' => [App\Support\ErrorMonitor\ErrorClassifier::class, 'beforeSendLog'],

];
