<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\Company;
use App\Models\Tenant\Configuration;
use App\Services\Crud\CompanySunatConfigService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Stevebauman\Location\Facades\Location;

/**
 * Configuración SUNAT de la empresa por API (/api/company/sunat-config,
 * /api/company/certificate, /api/company/pse-*) y GET /api/company sin secretos.
 *
 * El tenant de pruebas emite en beta con su configuración real: la BD va en
 * transacción y los certificados se escriben en una carpeta temporal
 * (tenant.sunat_certificates_path). Igual se toma la huella del .pem real
 * (storage/app/certificates/certificate_<RUC>.pem) y se verifica al final.
 */
class CompanySunatConfigTest extends CrudApiTestCase
{
    private const PFX_PASSWORD = 'clave-de-prueba';

    /** @var Company */
    private $company;

    /** @var string */
    private $certificatesDir;

    /** @var string */
    private $auditLog;

    /** @var string|null huella del certificado real antes del test */
    private $realPemHash;

    protected function setUp(): void
    {
        parent::setUp();

        $this->company = Company::query()->orderBy('id')->firstOrFail();

        $this->realPemHash = $this->realPemHash();

        $base = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'sunat-config-test-' . uniqid();
        $this->certificatesDir = $base . DIRECTORY_SEPARATOR . 'certificates';
        $this->auditLog = $base . DIRECTORY_SEPARATOR . 'sunat_config.log';
        config(['tenant.sunat_certificates_path' => $this->certificatesDir]);

        // Auditoría a un archivo propio del test
        config(['logging.channels.sunat_config' => ['driver' => 'single', 'path' => $this->auditLog, 'level' => 'info']]);
        app('log')->forgetChannel('sunat_config');

        // SystemActivityLog (Company::updated) consulta la ubicación de la IP por red
        Location::shouldReceive('get')->andReturn(false);

        // Bloqueo del proveedor del sistema desactivado (se prueba aparte)
        $this->setLocked(false);
    }

    protected function tearDown(): void
    {
        $base = dirname($this->certificatesDir);
        foreach (glob($this->certificatesDir . DIRECTORY_SEPARATOR . '*') ?: [] as $file) {
            @unlink($file);
        }
        @rmdir($this->certificatesDir);
        @unlink($this->auditLog);
        @rmdir($base);

        $after = $this->realPemHash();
        app('log')->forgetChannel('sunat_config');

        parent::tearDown();

        $this->assertSame($this->realPemHash, $after, 'El certificado real del tenant cambió durante el test');
    }

    // ------------------------------------------------------------------ helpers

    private function realPemHash(): ?string
    {
        $file = storage_path('app' . DIRECTORY_SEPARATOR . 'certificates' . DIRECTORY_SEPARATOR . 'certificate_' . $this->company->number . '.pem');

        return is_file($file) ? sha1_file($file) : null;
    }

    private function setLocked(bool $locked): void
    {
        DB::connection('tenant')->table('configurations')->update(['config_system_env' => !$locked]);
    }

    /**
     * PFX autofirmado. Con $days = 0 vence en el mismo segundo en que se
     * emite (openssl_csr_sign no acepta días negativos): se espera a que pase.
     */
    private function makePfx(?string $ruc, int $days = 365, string $password = self::PFX_PASSWORD): string
    {
        $key = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
        $dn = ['countryName' => 'PE', 'organizationName' => 'EMPRESA DE PRUEBA SAC', 'commonName' => 'EMPRESA DE PRUEBA SAC'];
        if ($ruc) {
            $dn['serialNumber'] = 'RUC' . $ruc;
            $dn['organizationalUnitName'] = 'RUC ' . $ruc;
        }

        $csr = openssl_csr_new($dn, $key, ['digest_alg' => 'sha256']);
        $cert = openssl_csr_sign($csr, null, $key, $days, ['digest_alg' => 'sha256'], random_int(1, PHP_INT_MAX));
        openssl_pkcs12_export($cert, $pfx, $key, $password);

        if ($days === 0) {
            sleep(2);
        }

        return $pfx;
    }

    private function uploadCertificate(string $pfx, string $password = self::PFX_PASSWORD, string $name = 'certificado.pfx', $user = null)
    {
        $this->app['auth']->forgetGuards();
        $user = $user ?: $this->admin;

        return $this->withHeaders(['Authorization' => 'Bearer ' . $user->api_token, 'Accept' => 'application/json'])
            ->post('/api/company/certificate', [
                'file' => UploadedFile::fake()->createWithContent($name, $pfx),
                'password' => $password,
            ]);
    }

    private function uploadValidCertificate(): void
    {
        $this->uploadCertificate($this->makePfx($this->company->number))->assertOk();
    }

    /** Deja la empresa en envío directo a SUNAT con usuario y clave SOL */
    private function setSunatCredentials(): void
    {
        DB::connection('tenant')->table('companies')->where('id', $this->company->id)->update([
            'soap_send_id' => '01',
            'send_document_to_pse' => false,
            'soap_username' => $this->company->number . 'PRUEBA01',
            'soap_password' => 'clave-sol-prueba',
            'sunat_sol_username' => $this->company->number . 'PRUEBA01',
            'sunat_sol_password' => 'clave-sol-prueba',
        ]);
    }

    private function goProduction()
    {
        return $this->api('PUT', 'company/sunat-config', ['soap_type_id' => '02', 'confirm_production' => true]);
    }

    private function auditContents(): string
    {
        return is_file($this->auditLog) ? (string) file_get_contents($this->auditLog) : '';
    }

    // ------------------------------------------------------------------ lectura

    public function test_get_sin_secretos()
    {
        // Secretos reconocibles (el tenant de pruebas tiene valores de relleno
        // que se repiten entre columnas)
        DB::connection('tenant')->table('companies')->where('id', $this->company->id)->update([
            'soap_password' => 'SECRETO-SOAP-1234',
            'sunat_sol_password' => 'SECRETO-SOL-1234',
            'sunat_client_secret' => 'SECRETO-CLIENT-1234',
            'password_pse' => 'SECRETO-PSE-1234',
        ]);
        $row = DB::connection('tenant')->table('companies')->where('id', $this->company->id)->first();

        $response = $this->api('GET', 'company/sunat-config')->assertOk()
            ->assertJsonStructure(['success', 'data' => [
                'editable',
                'environment' => ['soap_type_id', 'code', 'description'],
                'send_mode' => ['soap_send_id', 'description', 'channel', 'uses_pse'],
                'sol_user', 'has_sol_password', 'soap_url', 'ose', 'sunat_api',
                'has_certificate', 'certificate',
                'pse' => ['enabled', 'provider', 'has_credentials', 'has_password'],
                'ready_for_production' => ['ok', 'missing'],
                'warnings',
            ]]);

        $body = $response->getContent();
        foreach (['soap_password', 'sunat_sol_password', 'sunat_client_secret', 'password_pse', 'api_sunat_secret', 'sire_password', 'integrated_query_client_secret'] as $column) {
            $value = $row->{$column} ?? null;
            if (is_string($value) && strlen($value) >= 4) {
                $this->assertStringNotContainsString($value, $body, "La respuesta expone {$column}");
            }
        }
        $this->assertStringNotContainsString('PRIVATE KEY', $body);
        $this->assertArrayNotHasKey('soap_password', $response->json('data'));
        $this->assertArrayNotHasKey('password_pse', $response->json('data.pse'));
    }

    public function test_vendedor_recibe_403_en_todo()
    {
        $seller = $this->user;

        $this->api('GET', 'company/sunat-config', [], $seller)->assertStatus(403);
        $this->api('PUT', 'company/sunat-config', ['soap_url' => 'https://ose.example.com/ws'], $seller)->assertStatus(403);
        $this->api('PATCH', 'company/sunat-config', ['soap_url' => 'https://ose.example.com/ws'], $seller)->assertStatus(403);
        $this->api('POST', 'company/sunat-config/test', [], $seller)->assertStatus(403);
        $this->uploadCertificate($this->makePfx($this->company->number), self::PFX_PASSWORD, 'certificado.pfx', $seller)->assertStatus(403);
        $this->api('DELETE', 'company/certificate', [], $seller)->assertStatus(403);
        $this->api('GET', 'company/pse-providers', [], $seller)->assertStatus(403);
        $this->api('PUT', 'company/pse-config', ['user_pse' => 'x'], $seller)->assertStatus(403);

        $this->assertSame($this->company->certificate, Company::find($this->company->id)->certificate);
        $this->assertSame([], glob($this->certificatesDir . DIRECTORY_SEPARATOR . '*') ?: []);
    }

    // ------------------------------------------------------------------ edición

    public function test_put_parcial_y_clave_de_solo_escritura()
    {
        $this->setSunatCredentials();
        $before = DB::connection('tenant')->table('companies')->where('id', $this->company->id)->first();

        // Solo la URL: lo demás se conserva
        $this->api('PATCH', 'company/sunat-config', ['soap_url' => 'https://ose.example.com/ol-ti-itcpe/billService'])
            ->assertOk()
            ->assertJsonPath('data.soap_url', 'https://ose.example.com/ol-ti-itcpe/billService')
            ->assertJsonPath('data.environment.soap_type_id', $before->soap_type_id)
            ->assertJsonPath('data.sol_user', $before->sunat_sol_username);

        $after = DB::connection('tenant')->table('companies')->where('id', $this->company->id)->first();
        $this->assertSame($before->soap_password, $after->soap_password);
        $this->assertSame($before->sunat_sol_password, $after->sunat_sol_password);
        $this->assertSame($before->soap_type_id, $after->soap_type_id);

        // Nuevo usuario SOL sin clave: 422 (la clave anterior no le corresponde)
        $this->api('PUT', 'company/sunat-config', ['sunat_sol_username' => $this->company->number . 'OTRO'])
            ->assertStatus(422)->assertJsonValidationErrors('sunat_sol_password', 'message');

        // Usuario que no empieza con el RUC: 422
        $this->api('PUT', 'company/sunat-config', ['sunat_sol_username' => '10000000001USR', 'sunat_sol_password' => 'x'])
            ->assertStatus(422)->assertJsonValidationErrors('sunat_sol_username', 'message');

        // Con la clave: se guarda y nunca se devuelve
        $secret = 'NuevaClaveSol-' . random_int(1000, 9999);
        $response = $this->api('PUT', 'company/sunat-config', [
            'sunat_sol_username' => $this->company->number . 'OTRO',
            'sunat_sol_password' => $secret,
        ])->assertOk()
            ->assertJsonPath('data.sol_user', $this->company->number . 'OTRO')
            ->assertJsonPath('data.has_sol_password', true);
        $this->assertStringNotContainsString($secret, $response->getContent());

        $row = Company::find($this->company->id);
        $this->assertSame($secret, $row->sunat_sol_password);
        // En modo SUNAT el envío usa las mismas credenciales (igual que el web)
        $this->assertSame($this->company->number . 'OTRO', $row->soap_username);
        $this->assertSame($secret, $row->soap_password);

        // Alias soap_password según el modo (SUNAT → clave SOL)
        $this->api('PUT', 'company/sunat-config', ['soap_password' => 'otra-clave-sol'])->assertOk();
        $this->assertSame('otra-clave-sol', Company::find($this->company->id)->sunat_sol_password);

        // Cuerpo vacío
        $this->api('PUT', 'company/sunat-config', [])->assertStatus(422);

        // Auditoría: campos sí, valores secretos no
        $audit = $this->auditContents();
        $this->assertStringContainsString('sunat_config.environment.updated', $audit);
        $this->assertStringContainsString('sunat_sol_password', $audit);
        $this->assertStringContainsString((string) $this->admin->id, $audit);
        $this->assertStringNotContainsString($secret, $audit);
        $this->assertStringNotContainsString('otra-clave-sol', $audit);
    }

    public function test_cambio_a_ose_exige_credenciales()
    {
        $this->setSunatCredentials();

        $this->api('PUT', 'company/sunat-config', ['soap_send_id' => '02'])
            ->assertStatus(422)->assertJsonValidationErrors(['ose_username', 'ose_password'], 'message');

        $this->api('PUT', 'company/sunat-config', ['soap_send_id' => '99'])
            ->assertStatus(422)->assertJsonValidationErrors('soap_send_id', 'message');

        $this->api('PUT', 'company/sunat-config', [
            'soap_send_id' => '02',
            'ose_username' => 'usuario-ose',
            'ose_password' => 'clave-ose-secreta',
            'soap_url' => 'https://ose.example.com/billService',
        ])->assertOk()
            ->assertJsonPath('data.send_mode.channel', 'ose')
            ->assertJsonPath('data.ose.username', 'usuario-ose')
            ->assertJsonPath('data.ose.has_password', true)
            ->assertJsonMissing(['clave-ose-secreta']);

        $row = Company::find($this->company->id);
        $this->assertSame('usuario-ose', $row->soap_username);
        $this->assertSame('clave-ose-secreta', $row->soap_password);
    }

    public function test_bloqueo_del_proveedor_del_sistema()
    {
        $this->setLocked(true);

        $this->api('GET', 'company/sunat-config')->assertOk()->assertJsonPath('data.editable', false);
        $this->api('PUT', 'company/sunat-config', ['soap_send_id' => $this->company->soap_send_id === '01' ? '02' : '01'])->assertStatus(403);
        $this->api('PUT', 'company/sunat-config', ['sunat_sol_password' => 'x'])->assertStatus(403);
        $this->uploadCertificate($this->makePfx($this->company->number))->assertStatus(403);
        $this->api('DELETE', 'company/certificate')->assertStatus(403);

        // La URL sí se puede cambiar (como en el web)
        $this->api('PUT', 'company/sunat-config', ['soap_url' => 'https://ose.example.com/ws'])->assertOk();
    }

    // ------------------------------------------------------------------ certificado

    public function test_certificado_valido_se_guarda_sin_devolver_contenido()
    {
        $response = $this->uploadCertificate($this->makePfx($this->company->number))
            ->assertOk()
            ->assertJsonPath('data.certificate.ruc', (string) $this->company->number)
            ->assertJsonPath('data.certificate.ruc_matches', true)
            ->assertJsonPath('data.certificate.expired', false)
            ->assertJsonStructure(['data' => ['certificate' => ['subject', 'valid_from', 'valid_to', 'days_to_expire'], 'ready_for_production', 'warnings']]);

        $this->assertStringNotContainsString('BEGIN', $response->getContent());
        $this->assertGreaterThan(300, $response->json('data.certificate.days_to_expire'));

        $name = 'certificate_' . $this->company->number . '.pem';
        $this->assertSame($name, Company::find($this->company->id)->certificate);
        $pem = file_get_contents($this->certificatesDir . DIRECTORY_SEPARATOR . $name);
        $this->assertStringContainsString('BEGIN CERTIFICATE', $pem);
        $this->assertStringContainsString('PRIVATE KEY', $pem);

        $this->api('GET', 'company/sunat-config')->assertOk()
            ->assertJsonPath('data.has_certificate', true)
            ->assertJsonPath('data.certificate.ruc', (string) $this->company->number);

        $this->assertStringContainsString('sunat_config.certificate.uploaded', $this->auditContents());
        $this->assertStringNotContainsString(self::PFX_PASSWORD, $this->auditContents());
    }

    public function test_certificado_rechazado()
    {
        $original = Company::find($this->company->id)->certificate;

        // Contraseña incorrecta
        $this->uploadCertificate($this->makePfx($this->company->number), 'otra-clave')
            ->assertStatus(422)->assertJsonValidationErrors('password', 'message');

        // RUC distinto
        $this->uploadCertificate($this->makePfx('20100070970'))
            ->assertStatus(422)->assertJsonValidationErrors('file', 'message')
            ->assertJsonFragment(['El certificado pertenece al RUC 20100070970 y la empresa es ' . $this->company->number . '.']);

        // Vencido
        $expired = $this->uploadCertificate($this->makePfx($this->company->number, 0))
            ->assertStatus(422)->assertJsonValidationErrors('file', 'message');
        $this->assertStringContainsString('venció', $expired->json('message.file.0'));

        // Extensión
        $this->uploadCertificate($this->makePfx($this->company->number), self::PFX_PASSWORD, 'certificado.pem')
            ->assertStatus(422)->assertJsonValidationErrors('file', 'message');

        // No es un pfx
        $this->uploadCertificate('esto no es un certificado')
            ->assertStatus(422);

        $this->assertSame($original, Company::find($this->company->id)->certificate);
        $this->assertSame([], glob($this->certificatesDir . DIRECTORY_SEPARATOR . '*') ?: []);
    }

    public function test_certificado_sin_ruc_se_acepta_con_aviso()
    {
        $this->uploadCertificate($this->makePfx(null))
            ->assertOk()
            ->assertJsonPath('data.certificate.ruc', null)
            ->assertJsonFragment(['code' => 'certificate_ruc_unknown']);
    }

    // ------------------------------------------------------------------ producción

    public function test_pasar_a_produccion()
    {
        $this->setSunatCredentials();
        DB::connection('tenant')->table('companies')->where('id', $this->company->id)->update(['soap_type_id' => '01', 'certificate' => null]);

        // Sin confirmación: 422
        $this->api('PUT', 'company/sunat-config', ['soap_type_id' => '02'])
            ->assertStatus(422)->assertJsonValidationErrors('confirm_production', 'message');

        // Sin certificado: 409 con faltantes
        $missing = $this->goProduction()->assertStatus(409)->json('missing');
        $this->assertContains('certificate', array_column($missing, 'code'));
        $this->assertSame('01', Company::find($this->company->id)->soap_type_id);

        // Sin clave SOL: 409
        $this->uploadValidCertificate();
        DB::connection('tenant')->table('companies')->where('id', $this->company->id)->update(['soap_password' => null, 'sunat_sol_password' => null]);
        $missing = $this->goProduction()->assertStatus(409)->json('missing');
        $this->assertSame(['sol_credentials'], array_column($missing, 'code'));

        // Con todo: 200 (environment = alias de soap_type_id)
        $this->setSunatCredentials();
        $this->api('GET', 'company/sunat-config')->assertOk()->assertJsonPath('data.ready_for_production.ok', true);
        $this->api('PUT', 'company/sunat-config', ['environment' => 'production', 'confirm_production' => true])
            ->assertOk()
            ->assertJsonPath('data.environment.code', 'production')
            ->assertJsonPath('data.environment.soap_type_id', '02');
        $this->assertSame('02', Company::find($this->company->id)->soap_type_id);

        // En producción no se puede quitar el certificado
        $this->api('DELETE', 'company/certificate')->assertStatus(409);
        $this->assertNotNull(Company::find($this->company->id)->certificate);

        // Ni pasar a OSE sin URL (agrega un faltante)
        $this->api('PUT', 'company/sunat-config', ['soap_send_id' => '02', 'ose_username' => 'u', 'ose_password' => 'p'])
            ->assertStatus(409)->assertJsonFragment(['code' => 'ose_url']);

        // Volver a demo: también explícito
        $this->api('PUT', 'company/sunat-config', ['soap_type_id' => '01'])
            ->assertStatus(422)->assertJsonValidationErrors('confirm_demo', 'message');
        $this->api('PUT', 'company/sunat-config', ['soap_type_id' => '01', 'confirm_demo' => true])
            ->assertOk()->assertJsonPath('data.environment.code', 'demo');

        // En demo sí se puede quitar
        $this->api('DELETE', 'company/certificate')->assertOk()->assertJsonPath('data.has_certificate', false);
        $this->assertNull(Company::find($this->company->id)->certificate);
        $this->api('DELETE', 'company/certificate')->assertStatus(404);

        $audit = $this->auditContents();
        $this->assertStringContainsString('"soap_type_id":"02"', $audit);
        $this->assertStringContainsString('sunat_config.certificate.deleted', $audit);
        $this->assertStringNotContainsString('clave-sol-prueba', $audit);
    }

    // ------------------------------------------------------------------ PSE

    public function test_pse_proveedores_y_configuracion()
    {
        $providers = $this->api('GET', 'company/pse-providers')->assertOk()->json('data');
        $this->assertNotEmpty($providers);
        $provider = $providers[0];
        $this->assertArrayHasKey('supports_connection_test', $provider);

        // Habilitar sin usuario: 422
        DB::connection('tenant')->table('companies')->where('id', $this->company->id)->update(['user_pse' => null, 'password_pse' => null]);
        $this->api('PUT', 'company/pse-config', ['send_document_to_pse' => true, 'pse_provider_id' => $provider['id']])
            ->assertStatus(422)->assertJsonValidationErrors(['user_pse', 'password_pse'], 'message');

        // Proveedor inexistente / inactivo
        $this->api('PUT', 'company/pse-config', ['pse_provider_id' => 999])
            ->assertStatus(422)->assertJsonValidationErrors('pse_provider_id', 'message');

        $secret = 'ClavePse-' . random_int(1000, 9999);
        $response = $this->api('PUT', 'company/pse-config', [
            'send_document_to_pse' => true,
            'pse_provider_id' => $provider['id'],
            'user_pse' => 'usuario-pse',
            'password_pse' => $secret,
        ])->assertOk()
            ->assertJsonPath('data.enabled', true)
            ->assertJsonPath('data.provider.id', $provider['id'])
            ->assertJsonPath('data.has_password', true)
            ->assertJsonPath('data.has_credentials', true);
        $this->assertStringNotContainsString($secret, $response->getContent());
        $this->assertSame($secret, Company::find($this->company->id)->password_pse);

        // Parcial: cambiar el usuario conserva la clave
        $this->api('PATCH', 'company/pse-config', ['user_pse' => 'otro-usuario'])->assertOk();
        $row = Company::find($this->company->id);
        $this->assertSame('otro-usuario', $row->user_pse);
        $this->assertSame($secret, $row->password_pse);

        $this->api('GET', 'company/sunat-config')->assertOk()
            ->assertJsonPath('data.send_mode.channel', 'pse')
            ->assertJsonPath('data.ready_for_production.ok', true);

        // En producción con PSE: desactivarlo sin certificado deja la empresa sin poder emitir
        DB::connection('tenant')->table('companies')->where('id', $this->company->id)->update(['soap_type_id' => '02', 'certificate' => null]);
        $this->api('PUT', 'company/pse-config', ['send_document_to_pse' => false])
            ->assertStatus(409)->assertJsonFragment(['code' => 'certificate']);

        $this->assertStringContainsString('sunat_config.pse.updated', $this->auditContents());
        $this->assertStringNotContainsString($secret, $this->auditContents());
    }

    // ------------------------------------------------------------------ prueba de conexión

    public function test_probar_conexion_sin_salir_a_la_red()
    {
        // Las consultas de token se simulan: el test no sale a SUNAT ni al PSE
        $this->partialMock(CompanySunatConfigService::class, function ($mock) {
            $mock->shouldReceive('probeSunatApi')->andReturn(['status' => 'ok', 'message' => 'simulado']);
            $mock->shouldReceive('probePse')->andReturn(['status' => 'error', 'message' => 'simulado']);
        });

        $this->setSunatCredentials();
        $this->uploadValidCertificate();

        $this->api('POST', 'company/sunat-config/test')->assertOk()
            ->assertJsonPath('data.checks.certificate.status', 'ok')
            ->assertJsonPath('data.ok', true);

        DB::connection('tenant')->table('companies')->where('id', $this->company->id)->update([
            'send_document_to_pse' => true, 'pse_provider_id' => 3, 'user_pse' => 'u', 'password_pse' => 'p',
        ]);
        $this->api('POST', 'company/sunat-config/test')->assertOk()
            ->assertJsonPath('data.checks.certificate.status', 'skipped')
            ->assertJsonPath('data.checks.pse.status', 'error')
            ->assertJsonPath('data.ok', false);
    }

    // ------------------------------------------------------------------ GET /api/company

    public function test_get_company_ya_no_expone_secretos()
    {
        $company = $this->api('GET', 'company')->assertOk()->json('company');

        foreach (Company::SECRET_ATTRIBUTES as $column) {
            $this->assertArrayNotHasKey($column, $company, "GET /api/company expone {$column}");
        }

        // Campos que usan Mozo, Vendeya y la app
        foreach (['id', 'number', 'name', 'trade_name', 'logo', 'identity_document_type_id', 'soap_type_id'] as $field) {
            $this->assertArrayHasKey($field, $company);
        }
        $this->assertSame((string) $this->company->number, (string) $company['number']);
    }
}
