<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Company;
use App\Services\Crud\CompanySunatConfigService;
use App\Services\Tenant\SunatCredentials;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Configuración SUNAT de la empresa para dejarla lista para producción.
 * Solo administradores.
 *
 *   GET        /api/company/sunat-config        estado sin secretos + requisitos
 *   PUT|PATCH  /api/company/sunat-config        entorno, modo de envío y credenciales (parcial)
 *   POST       /api/company/sunat-config/test   prueba de credenciales (solo pide tokens)
 *   POST       /api/company/certificate         sube el .pfx/.p12 (multipart)
 *   DELETE     /api/company/certificate
 *   GET        /api/company/pse-providers
 *   PUT|PATCH  /api/company/pse-config          (parcial)
 *
 * Misma lógica que el panel web (CompanySunatConfigService). Además:
 *  - pasar a producción exige confirm_production = true y que
 *    ready_for_production esté ok (409 con la lista de faltantes); volver a
 *    demo exige confirm_demo = true;
 *  - estando en producción no se acepta un cambio que agregue faltantes (409);
 *  - el certificado se valida (contraseña, vigencia, RUC) antes de guardarlo;
 *  - sin config_system_env (bloqueo del proveedor del sistema) no se cambian
 *    entorno, modo, credenciales SOL/OSE ni el certificado (403).
 * Las claves son de solo escritura: nunca se devuelven.
 */
class CompanySunatConfigController extends CrudController
{
    /** Campos que el bloqueo config_system_env no deja cambiar */
    protected const LOCKED_FIELDS = [
        'soap_type_id', 'soap_send_id', 'sunat_sol_username', 'sunat_sol_password',
        'ose_username', 'ose_password',
    ];

    /** Campos de PUT /api/company/pse-config */
    protected const PSE_FIELDS = [
        'send_document_to_pse', 'pse_provider_id', 'user_pse', 'password_pse',
        'url_signature_pse', 'url_send_cdr_pse', 'url_login_pse', 'client_id_pse',
    ];

    /** @var CompanySunatConfigService */
    protected $service;

    public function __construct(CompanySunatConfigService $service)
    {
        $this->service = $service;
        $this->adminOnly();
    }

    public function show()
    {
        return $this->ok($this->service->summary($this->company()));
    }

    public function update(Request $request)
    {
        $string = ['sometimes', 'nullable', 'string', 'max:255'];

        $data = $request->validate([
            'soap_type_id' => ['sometimes', 'required', Rule::in([SunatCredentials::TYPE_DEMO, SunatCredentials::TYPE_PRODUCTION])],
            'environment' => ['sometimes', 'required', Rule::in(['demo', 'production'])],
            'confirm_production' => ['sometimes', 'boolean'],
            'confirm_demo' => ['sometimes', 'boolean'],
            'soap_send_id' => ['sometimes', 'required', Rule::in(array_keys(config('tables.system.soap_sends', [])))],
            'soap_url' => ['sometimes', 'nullable', 'string', 'max:255', 'url'],
            'sunat_sol_username' => $string,
            'sunat_sol_password' => $string,
            'sunat_client_id' => $string,
            'sunat_client_secret' => $string,
            'ose_username' => $string,
            'ose_password' => $string,
            // Alias: van al usuario/clave SOL o del OSE según el modo de envío
            'soap_username' => $string,
            'soap_password' => $string,
        ], [
            'soap_type_id.in' => 'Entorno no válido. Valores permitidos: 01 (demo), 02 (producción).',
            'soap_send_id.in' => 'Modo de envío no válido. Valores permitidos: ' . implode(', ', array_keys(config('tables.system.soap_sends', []))) . '.',
        ]);

        $editable = array_diff(array_keys($data), ['confirm_production', 'confirm_demo']);
        if (!$editable) {
            return $this->fail('Envía al menos uno de los campos: soap_type_id (o environment), soap_send_id, soap_url, sunat_sol_username, sunat_sol_password, ose_username, ose_password, sunat_client_id, sunat_client_secret.', 422);
        }

        if (!$this->service->hasUnifiedColumns()) {
            return $this->fail('Faltan migraciones del sistema para las credenciales SUNAT unificadas. Contacte a soporte.', 409);
        }

        $company = $this->company();
        $locked = $this->service->isLocked();
        $current_type = (string) $company->soap_type_id;

        // environment (demo|production) es un alias de soap_type_id
        if (array_key_exists('environment', $data)) {
            $type = $data['environment'] === 'production' ? SunatCredentials::TYPE_PRODUCTION : SunatCredentials::TYPE_DEMO;

            if (array_key_exists('soap_type_id', $data) && $data['soap_type_id'] !== $type) {
                throw ValidationException::withMessages(['environment' => 'environment y soap_type_id no coinciden.']);
            }

            $data['soap_type_id'] = $type;
            unset($data['environment']);
        }

        $target_type = $data['soap_type_id'] ?? $current_type;
        $target_send = (string) ($data['soap_send_id'] ?? $company->soap_send_id);

        // soap_username / soap_password: según el modo de envío resultante
        if (array_key_exists('soap_username', $data) || array_key_exists('soap_password', $data)) {
            if (SunatCredentials::usesPse($company)) {
                throw ValidationException::withMessages(['soap_username' => 'Con PSE las credenciales se configuran en PUT /api/company/pse-config.']);
            }

            $prefix = in_array($target_send, [SunatCredentials::SEND_OSE, SunatCredentials::SEND_OSE_SENDFACT], true) ? 'ose_' : 'sunat_sol_';
            foreach (['username', 'password'] as $suffix) {
                if (array_key_exists("soap_{$suffix}", $data)) {
                    $data[$prefix . $suffix] = $data[$prefix . $suffix] ?? $data["soap_{$suffix}"];
                    unset($data["soap_{$suffix}"]);
                }
            }
        }

        if ($locked) {
            $blocked = array_filter(self::LOCKED_FIELDS, function ($field) use ($data, $company) {
                if (!array_key_exists($field, $data)) {
                    return false;
                }
                // Reenviar el valor vigente no es un cambio
                return !in_array($field, ['soap_type_id', 'soap_send_id'], true)
                    || (string) $data[$field] !== (string) $company->{$field};
            });

            if ($blocked) {
                return $this->fail('El proveedor del sistema bloqueó el cambio de entorno, modo de envío y credenciales SOL/OSE de esta empresa. Campos no permitidos: ' . implode(', ', $blocked) . '.', 403);
            }
        }

        // Cambio de entorno: confirmación explícita
        if ($target_type !== $current_type) {
            if ($target_type === SunatCredentials::TYPE_PRODUCTION && !$request->boolean('confirm_production')) {
                throw ValidationException::withMessages([
                    'confirm_production' => 'Para pasar a producción envía "confirm_production": true. Desde ese momento los comprobantes se envían a SUNAT con validez legal.',
                ]);
            }

            if ($target_type === SunatCredentials::TYPE_DEMO && !$request->boolean('confirm_demo')) {
                throw ValidationException::withMessages([
                    'confirm_demo' => 'Para volver a demo envía "confirm_demo": true. Los comprobantes dejarán de enviarse a SUNAT producción.',
                ]);
            }
        }

        // Mismo arreglo que envía el formulario web, completado con lo guardado
        $input = [
            'soap_type_id' => $target_type,
            'soap_send_id' => $target_send,
            'soap_url' => array_key_exists('soap_url', $data) ? $data['soap_url'] : $company->soap_url,
            'sunat_sol_username' => $data['sunat_sol_username'] ?? null,
            'sunat_sol_password' => $data['sunat_sol_password'] ?? null,
            'sunat_client_id' => $data['sunat_client_id'] ?? null,
            'sunat_client_secret' => $data['sunat_client_secret'] ?? null,
            'ose_username' => $data['ose_username'] ?? (SunatCredentials::usesOse($company) ? $company->soap_username : null),
            'ose_password' => $data['ose_password'] ?? null,
        ];

        // Requisitos de producción con el resultado proyectado (sin guardar)
        if ($target_type === SunatCredentials::TYPE_PRODUCTION) {
            $projected = $this->service->applyEnvironment(clone $company, $input, $locked);

            if ($response = $this->blockedByReadiness($company, $projected, $target_type !== $current_type)) {
                return $response;
            }
        }

        $errors = $this->service->environmentErrors($company, $input);
        if ($errors) {
            throw ValidationException::withMessages($errors);
        }

        $this->service->saveEnvironment($company, $input, $locked, 'api', array_keys($data));

        $message = $target_type !== $current_type
            ? ($target_type === SunatCredentials::TYPE_PRODUCTION ? 'La empresa pasó a producción.' : 'La empresa volvió a demo.')
            : 'Configuración SUNAT actualizada.';

        return $this->ok($this->service->summary($company->fresh()), $message);
    }

    public function test()
    {
        return $this->ok($this->service->testConnection($this->company()));
    }

    // ------------------------------------------------------------------ certificado

    public function uploadCertificate(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'max:100'],
            'password' => ['required', 'string', 'max:255'],
        ], [
            'file.max' => 'El certificado no puede pesar más de 100 KB.',
        ]);

        $file = $request->file('file');
        if (!in_array(strtolower($file->getClientOriginalExtension()), ['pfx', 'p12'], true)) {
            throw ValidationException::withMessages(['file' => 'El certificado debe ser un archivo .pfx o .p12.']);
        }

        if ($this->service->isLocked()) {
            return $this->fail('El proveedor del sistema bloqueó el cambio del certificado de esta empresa.', 403);
        }

        $company = $this->company();
        $pfx = (string) file_get_contents($file->getRealPath());
        $password = (string) $request->input('password');

        $result = $this->service->inspectPfx($pfx, $password, (string) $company->number);
        if (!$result['ok']) {
            $field = strpos($result['error'], 'contraseña') !== false ? 'password' : 'file';
            throw ValidationException::withMessages([$field => $result['error']]);
        }

        $info = $result['info'];
        if ($info['expired']) {
            throw ValidationException::withMessages(['file' => "El certificado venció el {$info['valid_to']}."]);
        }
        if ($info['not_yet_valid']) {
            throw ValidationException::withMessages(['file' => "El certificado recién es válido desde el {$info['valid_from']}."]);
        }
        if ($info['ruc'] !== null && !$info['ruc_matches']) {
            throw ValidationException::withMessages(['file' => "El certificado pertenece al RUC {$info['ruc']} y la empresa es {$company->number}."]);
        }

        try {
            $this->service->storeCertificate($company, $pfx, $password, 'api');
        } catch (\Exception $e) {
            throw ValidationException::withMessages(['file' => 'No se pudo guardar el certificado: el archivo o la contraseña no son válidos.']);
        }

        $company = $company->fresh();
        $summary = $this->service->summary($company);

        return $this->ok([
            'certificate' => $summary['certificate'],
            'ready_for_production' => $summary['ready_for_production'],
            'warnings' => $summary['warnings'],
        ], 'Certificado guardado.');
    }

    public function destroyCertificate()
    {
        if ($this->service->isLocked()) {
            return $this->fail('El proveedor del sistema bloqueó el cambio del certificado de esta empresa.', 403);
        }

        $company = $this->company();

        if (empty($company->certificate)) {
            return $this->fail('La empresa no tiene certificado.', 404);
        }

        if ((string) $company->soap_type_id === SunatCredentials::TYPE_PRODUCTION && !SunatCredentials::usesPse($company)) {
            return $this->fail('La empresa está en producción: no puede quedar sin certificado. Suba el nuevo certificado (reemplaza al actual) o vuelva primero a demo.', 409);
        }

        $this->service->deleteCertificate($company, 'api');

        return $this->ok($this->service->summary($company->fresh()), 'Certificado eliminado.');
    }

    // ------------------------------------------------------------------ PSE

    public function pseProviders()
    {
        $providers = $this->service->pseProviders()->map(fn ($provider) => [
            'id' => (int) $provider->id,
            'name' => $provider->name,
            'description' => $provider->description,
            'supports_connection_test' => in_array((int) $provider->id, CompanySunatConfigService::PSE_TOKEN_PROVIDERS, true),
        ])->values();

        return $this->ok($providers);
    }

    public function updatePse(Request $request)
    {
        $url = ['sometimes', 'nullable', 'string', 'max:255', 'url'];
        $string = ['sometimes', 'nullable', 'string', 'max:255'];

        $data = $request->validate([
            'send_document_to_pse' => ['sometimes', 'required', 'boolean'],
            'pse_provider_id' => ['sometimes', 'nullable', 'integer', Rule::exists('tenant.pse_providers', 'id')->where('active', true)],
            'user_pse' => $string,
            'password_pse' => $string,
            'client_id_pse' => $string,
            'url_signature_pse' => $url,
            'url_send_cdr_pse' => $url,
            'url_login_pse' => $url,
        ], [
            'pse_provider_id.exists' => 'Proveedor PSE no válido o inactivo (ver GET /api/company/pse-providers).',
        ]);

        if (!$data) {
            return $this->fail('Envía al menos uno de los campos: ' . implode(', ', self::PSE_FIELDS) . '.', 422);
        }

        $company = $this->company();

        // Edición parcial: lo que no llega se conserva (la clave vacía también)
        $input = [];
        foreach (self::PSE_FIELDS as $field) {
            $input[$field] = array_key_exists($field, $data) ? $data[$field] : $company->{$field};
        }
        $input['send_document_to_pse'] = filter_var($input['send_document_to_pse'], FILTER_VALIDATE_BOOLEAN);
        $input['password_pse'] = $data['password_pse'] ?? null;

        // Mismas reglas que CompanyPseRequest
        if ($input['send_document_to_pse']) {
            $errors = [];
            if (empty($input['pse_provider_id'])) {
                $errors['pse_provider_id'] = 'Debe seleccionar un proveedor PSE.';
            }
            if (empty($input['user_pse'])) {
                $errors['user_pse'] = 'Debe ingresar el usuario de autenticación.';
            }
            if (empty($input['password_pse']) && empty($company->password_pse)) {
                $errors['password_pse'] = 'Debe ingresar la contraseña de autenticación.';
            }
            if ($errors) {
                throw ValidationException::withMessages($errors);
            }
        }

        if ((string) $company->soap_type_id === SunatCredentials::TYPE_PRODUCTION) {
            $projected = $this->service->applyPse(clone $company, $input);

            if ($response = $this->blockedByReadiness($company, $projected, false)) {
                return $response;
            }
        }

        $this->service->savePse($company, $input, 'api', array_keys($data));

        return $this->ok($this->service->summary($company->fresh())['pse'], 'Configuración PSE guardada.');
    }

    // ------------------------------------------------------------------ internos

    protected function company(): Company
    {
        $company = Company::query()->orderBy('id')->first();

        if (!$company) {
            $this->abortWith('La empresa no está registrada.', 404);
        }

        return $company;
    }

    /**
     * 409 si la configuración proyectada no sirve para producción. Al pasar a
     * producción cuenta todo faltante; estando ya en producción, solo los que
     * agrega el cambio (no se bloquea un arreglo parcial).
     */
    protected function blockedByReadiness(Company $company, Company $projected, bool $switching)
    {
        $readiness = $this->service->readiness($projected);
        $missing = $readiness['missing'];

        if (!$switching) {
            $existing = array_column($this->service->readiness($company)['missing'], 'code');
            $missing = array_values(array_filter($missing, fn ($item) => !in_array($item['code'], $existing, true)));
        }

        if (!$missing) {
            return null;
        }

        return $this->fail(
            $switching
                ? 'La empresa todavía no está lista para producción.'
                : 'La empresa está en producción y el cambio la dejaría sin poder emitir.',
            409,
            ['missing' => $missing]
        );
    }
}
