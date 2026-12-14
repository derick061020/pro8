<?php

use Monolog\Handler\StreamHandler;

return [

    /*
    |--------------------------------------------------------------------------
    | Default Log Channel
    |--------------------------------------------------------------------------
    |
    | This option defines the default log channel that gets used when writing
    | messages to the logs. The name specified in this option should match
    | one of the channels defined in the "channels" configuration array.
    |
    */

    'default' => env('LOG_CHANNEL', 'stack'),

    /*
    |--------------------------------------------------------------------------
    | Log Channels
    |--------------------------------------------------------------------------
    |
    | Here you may configure the log channels for your application. Out of
    | the box, Laravel uses the Monolog PHP logging library. This gives
    | you a variety of powerful log handlers / formatters to utilize.
    |
    | Available Drivers: "single", "daily", "slack", "syslog",
    |                    "errorlog", "monolog",
    |                    "custom", "stack"
    |
    */

    'channels' => [
        'stack' => [
            'driver' => 'stack',
            // Ej. LOG_STACK=daily,sentry_logs para mandar también los logs a GlitchTip
            // (sentry_logs lo registra el paquete de Sentry; requiere SENTRY_ENABLE_LOGS=true).
            'channels' => array_filter(array_map('trim', explode(',', env('LOG_STACK', 'single')))),
            'ignore_exceptions' => false,
        ],

        'single' => [
            'driver' => 'single',
            'path' => storage_path('logs/laravel.log'),
            'level' => 'debug',
        ],

        'daily' => [
            'driver' => 'daily',
            'path' => storage_path('logs/laravel.log'),
            'level' => 'debug',
            'days' => 7,
        ],

        // Auditoría de la configuración SUNAT de la empresa (entorno, certificado,
        // PSE): quién y qué campos cambió, nunca los valores secretos.
        'sunat_config' => [
            'driver' => 'daily',
            'path' => storage_path('logs/sunat_config.log'),
            'level' => 'info',
            'days' => 365,
        ],

        'facturalo' => [
            'driver' => 'daily',
            'path' => storage_path('logs/facturalo.log'),
            'level' => 'debug',
            'days' => 7,
        ],
        'emails' => [
            'driver' => 'daily',
            'path' => storage_path('logs/emails.log'),
            'level' => 'debug',
            'days' => 7,
        ],

        'slack' => [
            'driver' => 'slack',
            'url' => env('LOG_SLACK_WEBHOOK_URL'),
            'username' => 'Laravel Log',
            'emoji' => ':boom:',
            'level' => 'critical',
        ],

        'stderr' => [
            'driver' => 'monolog',
            'handler' => StreamHandler::class,
            'with' => [
                'stream' => 'php://stderr',
            ],
        ],

        'syslog' => [
            'driver' => 'syslog',
            'level' => 'debug',
        ],

        'errorlog' => [
            'driver' => 'errorlog',
            'level' => 'debug',
        ],
    ],

];
