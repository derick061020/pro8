<?php

return [
    'timeout' => 30,

    // La URL del canal de Waya la escribe el tenant y el servidor le hace peticiones.
    // Fuera de local se rechazan localhost e IPs internas; habilitar solo si Waya
    // corre en la misma red privada que el facturador.
    'allow_internal_hosts' => env('WAYA_ALLOW_INTERNAL_HOSTS', env('APP_ENV') === 'local'),
];
