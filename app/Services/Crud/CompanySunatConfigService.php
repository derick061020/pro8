<?php

namespace App\Services\Crud;

use App\CoreFacturalo\Helpers\Certificate\GenerateCertificate;
use App\Models\Tenant\Company;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use App\Services\Tenant\SunatCredentials;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Modules\ApiPeruDev\Helpers\DispatchEndpoints;
use Modules\PseService\Http\Gior\Service as PseService;
use Modules\PseService\Models\PseProvider;

/**
 * Configuración SUNAT de la empresa (entorno, canal de envío, credenciales,
 * certificado digital y PSE), compartida por el panel web
 * (Tenant\CompanyController, Tenant\CertificateController,
 * Requests\Tenant\CompanyEnvironmentRequest) y la API
 * (Tenant\Api\Crud\CompanySunatConfigController).
 *
 * El web guarda tal cual lo hacía antes: los métodos reciben el mismo arreglo
 * que llegaba en el Request. La API arma ese arreglo a partir de lo guardado
 * (edición parcial) y agrega sus controles (confirmación, requisitos de
 * producción, validación del certificado).
 *
 * Nunca devuelve ni registra valores secretos (claves, certificado).
 */
class CompanySunatConfigService
{
    /** Canal de log de auditoría (config/logging.php) */
    public const AUDIT_CHANNEL = 'sunat_config';

    /** Días antes del vencimiento del certificado en que se avisa */
    public const CERTIFICATE_WARNING_DAYS = 30;

    /** Proveedores PSE con consulta de token reutilizable (Gior\Service) */
    public const PSE_TOKEN_PROVIDERS = [2, 3, 5];

    // ------------------------------------------------------------------ estado

    /**
     * Sin config_system_env (lo habilita el proveedor del sistema) el entorno,
     * el canal y las credenciales SOL/OSE quedan bloqueados, igual que en la vista.
     */
    public function isLocked(?Configuration $configuration = null): bool
    {
        $configuration = $configuration ?: Configuration::first();

        return !($configuration && $configuration->config_system_env);
    }

    public function hasUnifiedColumns(): bool
    {
        return \Illuminate\Support\Facades\Schema::connection('tenant')->hasColumn('companies', 'sunat_sol_username');
    }

    /**
     * Estado de la configuración SIN secretos (solo indicadores has_*).
     */
    public function summary(Company $company): array
    {
        $sunat = SunatCredentials::fromCompany($company);
        $uses_pse = SunatCredentials::usesPse($company);
        $uses_ose = SunatCredentials::usesOse($company);
        $sends = config('tables.system.soap_sends', []);
        $types = config('tables.system.soap_types', []);
        $type = (string) $company->soap_type_id;
        $send = (string) $company->soap_send_id;

        $certificate = $this->certificateInfo($company);
        $readiness = $this->readiness($company, $certificate);

        return [
            'editable' => !$this->isLocked(),
            'environment' => [
                'soap_type_id' => $type,
                'code' => $type === SunatCredentials::TYPE_PRODUCTION ? 'production' : 'demo',
                'description' => $types[$type] ?? null,
            ],
            'send_mode' => [
                'soap_send_id' => $send,
                'description' => $sends[$send] ?? null,
                'channel' => $uses_pse ? 'pse' : ($uses_ose ? 'ose' : 'sunat'),
                'uses_pse' => $uses_pse,
            ],
            'sol_user' => $sunat->username(),
            'has_sol_password' => !empty($sunat->password()),
            'soap_url' => $company->soap_url,
            'ose' => [
                'username' => $uses_ose ? $company->soap_username : null,
                'has_password' => $uses_ose && !empty($company->soap_password),
            ],
            'sunat_api' => [
                'client_id' => $sunat->clientId(),
                'has_client_secret' => !empty($sunat->clientSecret()),
            ],
            'has_certificate' => $certificate !== null && ($certificate['file_exists'] ?? false),
            'certificate' => $certificate,
            'pse' => $this->pseSummary($company),
            'ready_for_production' => [
                'ok' => $readiness['ok'],
                'missing' => $readiness['missing'],
            ],
            'warnings' => array_merge($readiness['warnings'], $this->demoDocumentsWarnings($company)),
        ];
    }

    /**
     * Requisitos para emitir en producción con la configuración dada (puede
     * ser una proyección sin guardar).
     *
     * @return array{ok: bool, missing: array, warnings: array}
     */
    public function readiness(Company $company, $certificate = false): array
    {
        $missing = [];
        $warnings = [];
        $add = function (array &$list, string $code, string $message) {
            $list[] = ['code' => $code, 'message' => $message];
        };

        if (SunatCredentials::usesPse($company)) {
            $provider = $company->pse_provider_id
                ? PseProvider::query()->where('id', $company->pse_provider_id)->where('active', true)->first()
                : null;

            if (!$provider) {
                $add($missing, 'pse_provider', 'Seleccione un proveedor PSE activo.');
            }
            if (empty($company->user_pse)) {
                $add($missing, 'pse_user', 'Falta el usuario del PSE.');
            }
            if (empty($company->password_pse)) {
                $add($missing, 'pse_password', 'Falta la contraseña del PSE.');
            }

            return ['ok' => !$missing, 'missing' => $missing, 'warnings' => $warnings];
        }

        // Sin PSE la empresa firma con su propio certificado
        $certificate = $certificate === false ? $this->certificateInfo($company) : $certificate;

        if (!$certificate) {
            $add($missing, 'certificate', 'Suba el certificado digital (.pfx) de la empresa.');
        } elseif (!$certificate['file_exists']) {
            $add($missing, 'certificate_file', 'El archivo del certificado no existe en el servidor: vuelva a subirlo.');
        } elseif (!$certificate['readable']) {
            $add($missing, 'certificate_invalid', 'El certificado guardado no se puede leer: vuelva a subirlo.');
        } else {
            if ($certificate['expired']) {
                $add($missing, 'certificate_expired', "El certificado venció el {$certificate['valid_to']}.");
            } elseif ($certificate['days_to_expire'] <= self::CERTIFICATE_WARNING_DAYS) {
                $add($warnings, 'certificate_expiring', "El certificado vence en {$certificate['days_to_expire']} día(s).");
            }

            if ($certificate['ruc'] === null) {
                $add($warnings, 'certificate_ruc_unknown', 'No se pudo determinar el RUC del certificado: verifique que pertenezca a la empresa.');
            } elseif (!$certificate['ruc_matches']) {
                $add($missing, 'certificate_ruc_mismatch', "El certificado es del RUC {$certificate['ruc']} y la empresa es {$company->number}.");
            }
        }

        $send = (string) $company->soap_send_id;

        if ($send === '') {
            $add($missing, 'send_mode', 'Seleccione el modo de envío (SUNAT u OSE).');
        } elseif (SunatCredentials::usesOse($company)) {
            if (empty($company->soap_username) || empty($company->soap_password)) {
                $add($missing, 'ose_credentials', 'Faltan el usuario y la clave del OSE.');
            }
            if ($send === SunatCredentials::SEND_OSE && empty($company->soap_url)) {
                $add($missing, 'ose_url', 'Falta la URL del servicio del OSE (soap_url).');
            }
        } elseif ($send === SunatCredentials::SEND_SUNAT) {
            // Lo que usa el envío diario (Facturalo) en producción
            $username = trim((string) $company->soap_username);

            if ($username === '' || empty($company->soap_password)) {
                $add($missing, 'sol_credentials', 'Faltan el usuario secundario SOL y su clave.');
            } elseif (strpos($username, (string) $company->number) !== 0) {
                $add($missing, 'sol_username', "El usuario SOL debe empezar con el RUC de la empresa ({$company->number}).");
            }
        }

        return ['ok' => !$missing, 'missing' => $missing, 'warnings' => $warnings];
    }

    /**
     * Documentos emitidos en demo (lo mismo que avisa el web en tables()).
     */
    public function demoDocumentsWarnings(Company $company): array
    {
        $labels = [
            Document::class => 'Factura/Boleta o Nota de Crédito o Nota de Débito',
            SaleNote::class => 'Nota de Venta',
            Dispatch::class => 'Guía de Remisión',
        ];

        $types = [];
        foreach ($labels as $model => $label) {
            $count = $model::where('soap_type_id', SunatCredentials::TYPE_DEMO)->count();
            if ($count > 0) {
                $types[] = ['description' => $label, 'count' => $count];
            }
        }

        if (!$types) {
            return [];
        }

        return [[
            'code' => 'demo_documents',
            'message' => 'Hay documentos creados en demo: bórrelos para evitar conflictos en producción.',
            'types' => $types,
        ]];
    }

    // ------------------------------------------------------------------ entorno

    /**
     * Errores de la validación de entorno del web (CompanyEnvironmentRequest).
     *
     * @return array<string, string> campo => mensaje
     */
    public function environmentErrors(Company $company, array $input): array
    {
        $errors = [];
        $add = function ($field, $message) use (&$errors) {
            if (!isset($errors[$field])) {
                $errors[$field] = $message;
            }
        };

        $current = SunatCredentials::fromCompany($company);
        $uses_pse = SunatCredentials::usesPse($company);
        $type = (string) ($input['soap_type_id'] ?? '');
        $send = (string) ($input['soap_send_id'] ?? '');

        $sol_username = $this->clean($input, 'sunat_sol_username') ?? $current->username();
        $sol_password = $this->clean($input, 'sunat_sol_password');
        $client_id = $this->clean($input, 'sunat_client_id') ?? $current->clientId();
        $client_secret = $this->clean($input, 'sunat_client_secret');

        // Usuario SOL: RUC de la empresa + usuario
        if (!is_null($sol_username) && !preg_match('/^' . preg_quote((string) $company->number, '/') . '\S+$/', $sol_username)) {
            $add('sunat_sol_username', "Debe ser el RUC de la empresa seguido del usuario SOL. Ejemplo: {$company->number}USUARIO");
        }

        $username_changed = $sol_username !== $current->username();

        // Facturación directa a SUNAT en producción: el envío necesita usuario y clave SOL
        if (!$uses_pse && $type === SunatCredentials::TYPE_PRODUCTION && $send === SunatCredentials::SEND_SUNAT) {
            if (is_null($sol_username)) {
                $add('sunat_sol_username', 'El usuario SOL es obligatorio para enviar comprobantes a SUNAT en producción.');
            }

            // (el caso "cambió el usuario" lo cubre la regla siguiente)
            if (is_null($sol_password) && !$username_changed && empty($current->password())) {
                $add('sunat_sol_password', 'La clave SOL es obligatoria para enviar comprobantes a SUNAT en producción.');
            }
        }

        // Si cambia el usuario SOL, la clave anterior ya no le corresponde
        if (!is_null($sol_username) && $username_changed && is_null($sol_password)) {
            $add('sunat_sol_password', 'Ingrese la clave SOL del nuevo usuario.');
        }

        // Envío por OSE: credenciales del proveedor OSE
        if (!$uses_pse && in_array($send, [SunatCredentials::SEND_OSE, SunatCredentials::SEND_OSE_SENDFACT], true)) {
            if (is_null($this->clean($input, 'ose_username'))) {
                $add('ose_username', 'El usuario del OSE es obligatorio.');
            }

            $has_saved_ose_password = SunatCredentials::usesOse($company) && !empty($company->soap_password);

            if (is_null($this->clean($input, 'ose_password')) && !$has_saved_ose_password) {
                $add('ose_password', 'La clave del OSE es obligatoria.');
            }
        }

        // Client ID y Client Secret van en pareja
        if (!is_null($client_id) && is_null($client_secret)
            && ($client_id !== $current->clientId() || empty($current->clientSecret()))) {
            $add('sunat_client_secret', 'Ingrese el Client Secret de este Client ID.');
        }

        if (is_null($client_id) && !is_null($client_secret)) {
            $add('sunat_client_id', 'Ingrese el Client ID al que pertenece este Client Secret.');
        }

        return $errors;
    }

    /**
     * Aplica el entorno sobre el modelo SIN guardar (lógica de
     * CompanyController@storeEnvironment). Sirve para proyectar el resultado.
     */
    public function applyEnvironment(Company $company, array $input, bool $locked): Company
    {
        $current = SunatCredentials::fromCompany($company);
        $uses_pse = SunatCredentials::usesPse($company);
        $was_ose = SunatCredentials::usesOse($company);

        if (!$locked) {
            $company->soap_type_id = $input['soap_type_id'] ?? null;

            if (!is_null($this->clean($input, 'soap_send_id'))) {
                $company->soap_send_id = $input['soap_send_id'];
            }
        }

        $company->soap_url = $input['soap_url'] ?? null;

        // Credenciales SUNAT unificadas
        $sol_username = $locked ? $current->username() : ($this->clean($input, 'sunat_sol_username') ?? $current->username());
        $sol_password = $locked ? $current->password() : $this->clean($input, 'sunat_sol_password');

        if (!$locked && is_null($sol_password) && $sol_username === $current->username()) {
            $sol_password = $current->password();
        }

        $client_id = $this->clean($input, 'sunat_client_id') ?? $current->clientId();
        $client_secret = $this->clean($input, 'sunat_client_secret');

        if (is_null($client_secret) && !is_null($client_id) && $client_id === $current->clientId()) {
            $client_secret = $current->clientSecret();
        }

        $company->sunat_sol_username = $sol_username;
        $company->sunat_sol_password = is_null($sol_username) ? null : $sol_password;
        $company->sunat_client_id = $client_id;
        $company->sunat_client_secret = is_null($client_id) ? null : $client_secret;

        // Credenciales del envío de comprobantes (las lee Facturalo): con PSE no se tocan
        if (!$locked && !$uses_pse) {
            if (SunatCredentials::usesOse($company)) {
                $ose_password = $this->clean($input, 'ose_password');

                $company->soap_username = $this->clean($input, 'ose_username');
                $company->soap_password = is_null($ose_password) && $was_ose ? $company->soap_password : $ose_password;
            } elseif ((string) $company->soap_send_id === SunatCredentials::SEND_SUNAT) {
                $company->soap_username = $sol_username;
                $company->soap_password = $company->sunat_sol_password;
            }
        }

        return $company;
    }

    /**
     * Guarda el entorno, invalida los tokens que dependen de las credenciales
     * y registra la auditoría.
     */
    public function saveEnvironment(Company $company, array $input, bool $locked, string $via = 'web', ?array $fields = null): Company
    {
        $before = $this->snapshot($company);

        $this->applyEnvironment($company, $input, $locked);
        $company->save();

        $this->forgetTokens($company);
        $this->audit('environment.updated', $via, $company, $before, $fields ?? array_keys($input));

        return $company;
    }

    /**
     * Tokens cacheados con las credenciales anteriores: el de la API de guías
     * (ServiceDispatch) y el de SIRE. El del PSE ya incluye las credenciales
     * en su clave.
     */
    public function forgetTokens(Company $company): void
    {
        Cache::forget("{$company->number}_token_sunat");
        Cache::forget('sire_token');
    }

    // ------------------------------------------------------------------ certificado

    public function certificatesPath(): string
    {
        $path = config('tenant.sunat_certificates_path');

        return rtrim($path ?: storage_path('app' . DIRECTORY_SEPARATOR . 'certificates'), DIRECTORY_SEPARATOR);
    }

    public function certificateFile(Company $company): ?string
    {
        if (empty($company->certificate)) {
            return null;
        }

        return $this->certificatesPath() . DIRECTORY_SEPARATOR . basename((string) $company->certificate);
    }

    /**
     * Abre un .pfx/.p12 y devuelve sus datos públicos (sin claves).
     *
     * @return array{ok: bool, error?: string, info?: array}
     */
    public function inspectPfx(string $pfx, string $password, string $ruc): array
    {
        $certs = [];

        if (!@openssl_pkcs12_read($pfx, $certs, $password)) {
            $errors = [];
            while ($message = openssl_error_string()) {
                $errors[] = $message;
            }
            $detail = strtolower(implode(' ', $errors));

            // OpenSSL 3 sin proveedor legacy no abre .pfx con cifrado antiguo (RC2)
            if (strpos($detail, 'unsupported') !== false) {
                return ['ok' => false, 'error' => 'El certificado usa un cifrado antiguo que el servidor no admite. Expórtelo de nuevo con cifrado AES (o como .p12 moderno).'];
            }

            return ['ok' => false, 'error' => 'No se pudo abrir el certificado: la contraseña es incorrecta o el archivo no es un .pfx/.p12 válido.'];
        }

        if (empty($certs['cert']) || empty($certs['pkey'])) {
            return ['ok' => false, 'error' => 'El archivo no contiene el certificado y su clave privada.'];
        }

        if (!@openssl_x509_check_private_key($certs['cert'], $certs['pkey'])) {
            return ['ok' => false, 'error' => 'La clave privada del archivo no corresponde al certificado.'];
        }

        $info = $this->parseCertificate($certs['cert'], $ruc);

        if (!$info) {
            return ['ok' => false, 'error' => 'No se pudo leer el certificado del archivo.'];
        }

        return ['ok' => true, 'info' => $info];
    }

    /**
     * Datos públicos de un certificado X.509 en PEM.
     */
    public function parseCertificate(string $pem, string $ruc): ?array
    {
        $parsed = @openssl_x509_parse($pem);

        if (!$parsed) {
            return null;
        }

        $subject = $parsed['subject'] ?? [];
        $issuer = $parsed['issuer'] ?? [];
        $from = (int) ($parsed['validFrom_time_t'] ?? 0);
        $to = (int) ($parsed['validTo_time_t'] ?? 0);
        $now = time();
        $detected = $this->detectRuc($parsed);

        return [
            'subject' => $this->flatten($subject['CN'] ?? null),
            'organization' => $this->flatten($subject['O'] ?? null),
            'issuer' => $this->flatten($issuer['CN'] ?? ($issuer['O'] ?? null)),
            'serial_number' => $parsed['serialNumberHex'] ?? ($parsed['serialNumber'] ?? null),
            'ruc' => $detected,
            'ruc_matches' => $detected === null ? null : $detected === (string) $ruc,
            'valid_from' => $from ? date('Y-m-d H:i:s', $from) : null,
            'valid_to' => $to ? date('Y-m-d H:i:s', $to) : null,
            'days_to_expire' => $to ? (int) floor(($to - $now) / 86400) : null,
            'expired' => $to ? $to < $now : true,
            'not_yet_valid' => $from ? $from > $now : false,
        ];
    }

    /**
     * RUC del titular: los certificados de las entidades acreditadas por
     * INDECOPI lo traen en serialNumber, organizationIdentifier (VATPE-...),
     * OU o el CN. Se buscan RUC de 11 dígitos (10, 15, 16, 17 o 20) en el
     * subject; null si no hay ninguno (persona natural con DNI, etc.).
     */
    public function detectRuc(array $parsed): ?string
    {
        $values = [];
        array_walk_recursive($parsed['subject'], function ($value) use (&$values) {
            $values[] = (string) $value;
        });
        $values[] = (string) ($parsed['name'] ?? '');

        $found = [];
        foreach ($values as $value) {
            if (preg_match_all('/(?<!\d)((?:10|15|16|17|20)\d{9})(?!\d)/', $value, $matches)) {
                foreach ($matches[1] as $ruc) {
                    $found[$ruc] = true;
                }
            }
        }

        if (!$found) {
            return null;
        }

        // Con varios candidatos se toma el primero en el orden del subject
        return (string) array_key_first($found);
    }

    /**
     * Datos del certificado guardado de la empresa (null si no tiene).
     */
    public function certificateInfo(Company $company): ?array
    {
        $file = $this->certificateFile($company);

        if (!$file) {
            return null;
        }

        $base = ['file_exists' => is_file($file), 'readable' => false];

        if (!$base['file_exists']) {
            return $base;
        }

        $info = $this->parseCertificate((string) @file_get_contents($file), (string) $company->number);

        return $info ? array_merge($base, ['readable' => true], $info) : $base;
    }

    /**
     * Guarda el certificado igual que el web (CertificateController@uploadFile):
     * PEM (certificado + clave) en certificates/certificate_<RUC>.pem y el
     * nombre en companies.certificate. Lanza Exception si no abre.
     */
    public function storeCertificate(Company $company, string $pfx, ?string $password, string $via = 'web'): string
    {
        $before = $this->snapshot($company);

        $pem = GenerateCertificate::typePEM($pfx, $password);
        $name = 'certificate_' . $company->number . '.pem';
        $directory = $this->certificatesPath();

        if (!file_exists($directory)) {
            mkdir($directory, 0777, true);
        }

        file_put_contents($directory . DIRECTORY_SEPARATOR . $name, $pem);

        $company->certificate = $name;
        $company->save();

        $this->audit('certificate.uploaded', $via, $company, $before, ['certificate']);

        return $name;
    }

    /**
     * Quita el certificado igual que el web (solo la columna; el archivo queda).
     */
    public function deleteCertificate(Company $company, string $via = 'web'): void
    {
        $before = $this->snapshot($company);

        $company->certificate = null;
        $company->save();

        $this->audit('certificate.deleted', $via, $company, $before, ['certificate']);
    }

    // ------------------------------------------------------------------ PSE

    public function pseProviders()
    {
        return PseProvider::select('id', 'name', 'description', 'active')
            ->where('active', true)
            ->get();
    }

    /**
     * Configuración PSE SIN la contraseña.
     */
    public function pseSummary(Company $company): array
    {
        $provider = $company->pse_provider_id
            ? PseProvider::select('id', 'name', 'description', 'active')->find($company->pse_provider_id)
            : null;

        return [
            'enabled' => (bool) $company->send_document_to_pse,
            'provider' => $provider ? [
                'id' => (int) $provider->id,
                'name' => $provider->name,
                'description' => $provider->description,
                'active' => (bool) $provider->active,
            ] : null,
            'pse_provider_id' => $company->pse_provider_id ? (int) $company->pse_provider_id : null,
            'user_pse' => $company->user_pse,
            'has_password' => !empty($company->password_pse),
            'has_credentials' => !empty($company->user_pse) && !empty($company->password_pse),
            'url_signature_pse' => $company->url_signature_pse,
            'url_send_cdr_pse' => $company->url_send_cdr_pse,
            'url_login_pse' => $company->url_login_pse,
            'client_id_pse' => $company->client_id_pse,
        ];
    }

    /**
     * Guarda la configuración PSE igual que el web (CompanyController@storeSendPse):
     * reemplaza todos los campos; la contraseña vacía conserva la guardada.
     */
    public function applyPse(Company $company, array $input): Company
    {
        $company->send_document_to_pse = $input['send_document_to_pse'] ?? null;
        $company->pse_provider_id = $input['pse_provider_id'] ?? null;
        $company->url_signature_pse = $input['url_signature_pse'] ?? null;
        $company->url_send_cdr_pse = $input['url_send_cdr_pse'] ?? null;
        $company->client_id_pse = $input['client_id_pse'] ?? null;
        $company->url_login_pse = $input['url_login_pse'] ?? null;
        $company->user_pse = $input['user_pse'] ?? null;
        $company->password_pse = $input['password_pse'] ?? $company->password_pse;

        return $company;
    }

    public function savePse(Company $company, array $input, string $via = 'web', ?array $fields = null): Company
    {
        $before = $this->snapshot($company);

        $this->applyPse($company, $input);
        $company->save();

        $this->audit('pse.updated', $via, $company, $before, $fields ?? array_keys($input));

        return $company;
    }

    // ------------------------------------------------------------------ prueba de conexión

    /**
     * Prueba sin efectos sobre comprobantes: solo pide un token de acceso.
     *
     *  - certificado: validación local;
     *  - PSE (Gior, QPSE, Validapse): token del proveedor (Gior\Service);
     *  - API SUNAT (guías/SIRE): token OAuth con usuario SOL + Client ID/Secret
     *    contra SUNAT producción (valida las credenciales reales);
     *  - OSE y SOL sin Client ID: no hay consulta sin enviar un comprobante.
     */
    public function testConnection(Company $company): array
    {
        $checks = [];
        $certificate = $this->certificateInfo($company);

        if (SunatCredentials::usesPse($company)) {
            $checks['certificate'] = ['status' => 'skipped', 'message' => 'Con PSE el proveedor firma los comprobantes.'];
        } elseif (!$certificate || !$certificate['file_exists'] || !$certificate['readable']) {
            $checks['certificate'] = ['status' => 'error', 'message' => 'La empresa no tiene un certificado válido.'];
        } elseif ($certificate['expired']) {
            $checks['certificate'] = ['status' => 'error', 'message' => "El certificado venció el {$certificate['valid_to']}."];
        } elseif ($certificate['ruc'] !== null && !$certificate['ruc_matches']) {
            $checks['certificate'] = ['status' => 'error', 'message' => "El certificado es del RUC {$certificate['ruc']}."];
        } else {
            $checks['certificate'] = ['status' => 'ok', 'message' => "Certificado vigente hasta {$certificate['valid_to']}."];
        }

        if (SunatCredentials::usesPse($company)) {
            if (!in_array((int) $company->pse_provider_id, self::PSE_TOKEN_PROVIDERS, true)) {
                $checks['pse'] = ['status' => 'skipped', 'message' => 'La prueba no está disponible para este proveedor PSE.'];
            } elseif (empty($company->user_pse) || empty($company->password_pse)) {
                $checks['pse'] = ['status' => 'error', 'message' => 'Faltan el usuario o la contraseña del PSE.'];
            } else {
                $checks['pse'] = $this->probePse($company);
            }
        }

        $sunat = SunatCredentials::fromCompany($company);
        if ($sunat->hasSol() && $sunat->hasApi()) {
            $checks['sunat_api'] = $this->probeSunatApi($company, $sunat);
        } else {
            $checks['sunat_api'] = ['status' => 'skipped', 'message' => 'Configure usuario SOL, clave, Client ID y Client Secret para probar la API de SUNAT.'];
        }

        if (!SunatCredentials::usesPse($company) && SunatCredentials::usesOse($company)) {
            $checks['ose'] = ['status' => 'skipped', 'message' => 'El OSE solo se puede probar enviando un comprobante.'];
        }

        $ok = !collect($checks)->contains(fn ($check) => $check['status'] === 'error');

        return ['ok' => $ok, 'checks' => $checks];
    }

    /**
     * Token del PSE con la configuración guardada (ambiente de la empresa).
     */
    public function probePse(Company $company): array
    {
        try {
            (new PseService($company))->getToken(true);

            return ['status' => 'ok', 'message' => 'El PSE aceptó las credenciales.'];
        } catch (\Throwable $e) {
            return ['status' => 'error', 'message' => 'El PSE rechazó las credenciales o no respondió.'];
        }
    }

    /**
     * Token OAuth de la API de SUNAT (la misma de ServiceDispatch) con tiempo
     * máximo y sin dejar el token en caché.
     */
    public function probeSunatApi(Company $company, SunatCredentials $sunat): array
    {
        try {
            $response = Http::asForm()
                ->connectTimeout(10)
                ->timeout(20)
                ->post(str_replace('{client_id}', $sunat->clientId(), DispatchEndpoints::TOKEN), [
                    'grant_type' => 'password',
                    'scope' => 'https://api-cpe.sunat.gob.pe',
                    'client_id' => $sunat->clientId(),
                    'client_secret' => $sunat->clientSecret(),
                    'username' => $sunat->username(),
                    'password' => $sunat->password(),
                ]);

            if ($response->successful() && $response->json('access_token')) {
                return ['status' => 'ok', 'message' => 'SUNAT aceptó el usuario SOL y la aplicación (Client ID).'];
            }

            return ['status' => 'error', 'message' => 'SUNAT rechazó las credenciales: ' . ($response->json('error_description') ?: 'HTTP ' . $response->status())];
        } catch (\Throwable $e) {
            return ['status' => 'error', 'message' => 'No se pudo conectar con SUNAT.'];
        }
    }

    // ------------------------------------------------------------------ auditoría

    /**
     * Valores no secretos que se registran (antes → después).
     */
    protected function snapshot(Company $company): array
    {
        return [
            'soap_type_id' => $company->soap_type_id,
            'soap_send_id' => $company->soap_send_id,
            'send_document_to_pse' => (bool) $company->send_document_to_pse,
            'pse_provider_id' => $company->pse_provider_id,
            'certificate' => !empty($company->certificate),
        ];
    }

    /**
     * Registra quién cambió qué (solo nombres de campos y valores no secretos)
     * en el canal sunat_config. Además, Company::updated deja su registro en
     * system_activity_logs (LevelAccess) para las columnas que vigila.
     */
    public function audit(string $action, string $via, Company $company, array $before, array $fields): void
    {
        try {
            $user = auth()->user();
            $request = request();

            Log::channel(self::AUDIT_CHANNEL)->info("sunat_config.{$action}", [
                'via' => $via,
                'company' => $company->number,
                'user_id' => $user->id ?? null,
                'user_email' => $user->email ?? null,
                'ip' => $request ? $request->ip() : null,
                'fields' => array_values(array_unique($fields)),
                'changed_columns' => array_values(array_diff(array_keys($company->getChanges()), ['updated_at'])),
                'before' => $before,
                'after' => $this->snapshot($company),
            ]);
        } catch (\Throwable $e) {
            // La auditoría nunca corta el guardado
            Log::warning('No se pudo registrar la auditoría de configuración SUNAT: ' . $e->getMessage());
        }
    }

    // ------------------------------------------------------------------ internos

    protected function clean(array $input, string $key): ?string
    {
        $value = $input[$key] ?? null;

        if (is_null($value) || is_array($value)) {
            return null;
        }

        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }

    protected function flatten($value): ?string
    {
        if (is_array($value)) {
            return implode(', ', $value);
        }

        return $value === null ? null : (string) $value;
    }
}
