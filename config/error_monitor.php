<?php

/*
|--------------------------------------------------------------------------
| Clasificación de errores para el monitoreo (GlitchTip)
|--------------------------------------------------------------------------
|
| Cada error enviado lleva estas etiquetas:
|   producto   pro10, pro9, mozo...
|   nivel      sistema | tenant-codigo | tenant-config
|   severidad  p1 (crítico) | p2 (alto) | p3 (medio) | p4 (bajo)
|   modulo     área del código donde ocurrió (Document, Pos, facturacion...)
|   tenant     fqdn del tenant (solo si hay uno activo)
|
| Orden de decisión de la severidad:
|   1. Mensaje que indica caída de infraestructura          -> p1
|   2. Error de configuración del tenant (no es un bug)     -> config_tenant_severity
|   3. Mensaje conocido (message_severity)                   -> su severidad
|   4. Área del código donde ocurrió (areas)                 -> su severidad
|   5. Si nada aplica                                        -> default_severity
|
*/

return [

    'product' => env('SENTRY_PRODUCT', 'pro9'),

    'default_severity' => 'p3',

    // Errores que no son fallos del sistema: no se envían.
    'ignore' => [
        'exceptions' => [
            App\Exceptions\CashRuleException::class,
        ],
        // Mismos archivos que el Handler responde como 405/422 (errores del usuario).
        'files' => [
            'InventoryTrait.php',
            'UploadFileHelper.php',
        ],
        // Mensajes que no indican una falla (patrones sobre "Clase: mensaje").
        'messages' => [
            '/unlink\(\/tmp\/[^)]*\): No such file or directory/', // temporal ya borrado
        ],
    ],

    // Infraestructura caída o sin recursos: afecta a todos.
    'p1_patterns' => [
        '/SQLSTATE\[HY000\] \[(2002|2006|1040|1045)\]/', // sin conexión, servidor ido, demasiadas conexiones, acceso denegado
        '/server has gone away/i',
        '/Connection refused/i',
        '/No space left on device/i',
        '/Disk quota exceeded/i',
        '/(Redis|Predis).*(connection|connect)/i',
    ],

    // Errores por datos o configuración del tenant: no es un bug del código.
    'config_tenant_severity' => 'p4',
    'config_tenant_patterns' => [
        '/certificado.*venci/i',
        '/certificate.*expired/i',
        '/(usuario|clave) sol/i',
        '/credenciales.*(sunat|ose|pse)/i',
        '/token.*(mercado ?pago|whatsapp).*(inv[aá]lido|expir)/i',
        '/Failed to authenticate on SMTP server/i', // correo del tenant mal configurado
    ],

    // Mensajes conocidos => severidad. Se busca de arriba abajo; la primera coincidencia gana.
    'message_severity' => [
        // Respuestas de SUNAT que se resuelven solas al volver a consultar.
        '/Code: 0*(127|98); Description/' => 'p4', // ticket no existe / procesamiento aún no termina
        // SUNAT, OSE o PSE no responde: servicio externo, no es un bug.
        '/Code: 0*133; Description|no puede responder su solicitud/i' => 'p3',
        // Resto de respuestas de SUNAT, OSE o PSE (rechazos, formato inválido...).
        '/Code: [^;]*; Description/' => 'p3',
        // Enlace de cotización sin código válido (dato del usuario).
        '/El código .* es inválido, no se encontro la cotización/u' => 'p4',
        // Un proceso pesado sin memoria (reporte, exportación): afecta a ese tenant, no a todos.
        '/Allowed memory size of \d+ bytes exhausted/i' => 'p2',
    ],

    // Área del código (primer archivo propio en la traza) => [módulo, severidad].
    // Se busca de arriba abajo; la primera coincidencia gana.
    'areas' => [
        'app/CoreFacturalo/' => ['facturacion', 'p2'],
        'modules/Document/' => ['Document', 'p2'],
        'modules/Dispatch/' => ['Dispatch', 'p2'],
        'modules/Pos/' => ['Pos', 'p2'],
        'modules/Sale/' => ['Sale', 'p2'],
        'modules/Payment/' => ['Payment', 'p2'],
        'modules/MercadoPago/' => ['MercadoPago', 'p2'],
        'modules/Restaurant/' => ['Restaurant', 'p2'],
        'modules/Order/' => ['Order', 'p2'],
        'modules/PseService/' => ['PseService', 'p2'],
        'modules/Suscription/' => ['Suscription', 'p2'],
        'modules/FullSuscription/' => ['FullSuscription', 'p2'],
        'modules/ApiPeruDev/' => ['ApiPeruDev', 'p4'],
        'modules/Padron/' => ['Padron', 'p4'],
        // Resto de módulos: su nombre, con la severidad por defecto.
        'modules/' => [null, null],
        'app/' => ['app', null],
    ],

];
