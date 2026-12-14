<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\Tenant\ExchangeRate;
use App\Models\Tenant\Person;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Modules\ExtraServices\Models\ExtraServices;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Consultas de la API anterior: RUC/DNI/placa (apidocs con Http::fake), RUC y
 * DNI directos a SUNAT/JNE (deprecados), tipo de cambio, estado del CDR,
 * validación de CPE y búsqueda pública de comprobantes.
 *
 * Nunca se llama a un servicio real:
 *  - lo que usa Http:: (apidocs) se simula con Http::fake y preventStrayRequests;
 *  - lo que usa curl/Guzzle/file_get_contents directo no se puede simular con
 *    Http::fake. Para esos se corta la red con un proxy local inexistente
 *    (blackholeNetwork) y se prueba el camino de error o el de validación local:
 *      services/ruc/{n}   Sunat (file_get_contents sin proxy): solo validación de longitud
 *      services/dni/{n}   Jne (curl sin manejo de error): solo validación de longitud
 *      validate_cpe       ValidateCpe2 (Guzzle propio): SUNAT inaccesible -> success false
 *      validate-document  AuthApi/ValidateCpe (curl): SUNAT inaccesible -> success false
 *      consult_cdr_status con comprobante: SOAP a SUNAT (no simulable), solo validación y "no encontrado"
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/ConsultasApiTest.php
 */
class ConsultasApiTest extends CrudApiTestCase
{
    use LegacyOperationsFixtures;

    private const APIDOCS_URL = 'https://apidocs.example.test';

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpLegacyFixtures();
        // extra_services y el contador de consumo de apidocs viven en system
        $this->beginSystemTransaction();
    }

    protected function tearDown(): void
    {
        $this->tearDownLegacyFixtures();
        parent::tearDown();
    }

    private function enableApidocs(bool $active = true): void
    {
        $config = ExtraServices::first() ?: new ExtraServices();
        $config->forceFill(['urlServiceApidocs' => self::APIDOCS_URL, 'isActiveApidocs' => $active])->save();
    }

    public function test_consulta_ruc_y_dni_por_apidocs_simulado()
    {
        $this->enableApidocs();
        Http::fake([
            self::APIDOCS_URL . '/api/ruc/*' => Http::response(['data' => [
                'nombre_o_razon_social' => 'EMPRESA DE PRUEBA S.A.C.', 'nombre_comercial' => 'PRUEBA',
                'direccion_completa' => 'AV. LOS TESTS 123', 'ubigeo' => ['15', '1501', '150101'],
                'condicion' => 'HABIDO', 'estado' => 'ACTIVO', 'es_agente_de_retencion' => 'SI',
            ], 'meta' => ['source' => 'beta']], 200),
            self::APIDOCS_URL . '/api/dni/*' => Http::response(['data' => [
                'nombre_completo' => 'PEREZ GOMEZ, JUAN', 'direccion' => 'JR. PRUEBA 1', 'ubigeo' => ['15', '1501', '150101'],
            ]], 200),
        ]);

        $this->api('GET', 'service/ruc/20123456789')->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'EMPRESA DE PRUEBA S.A.C.')
            ->assertJsonPath('data.address', 'AV. LOS TESTS 123')
            ->assertJsonPath('data.condition', 'HABIDO')
            ->assertJsonPath('data.is_agent_retention', true)
            ->assertJsonPath('data.location_id', ['15', '1501', '150101'])
            ->assertJsonPath('source', 'apiperu.dev');

        $this->api('GET', 'service/dni/12345678')->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'PEREZ GOMEZ, JUAN')
            ->assertJsonPath('data.district_id', '150101');

        Http::assertSent(fn ($request) => $request->url() === self::APIDOCS_URL . '/api/ruc/20123456789' && $request->hasHeader('X-Signature'));

        // Validación local: no consume el servicio
        $sent = count(Http::recorded());
        $this->api('GET', 'service/ruc/123')->assertOk()->assertJsonPath('success', false)->assertJsonPath('message', 'El RUC debe tener 11 dígitos');
        $this->assertCount($sent, Http::recorded());
    }

    public function test_consulta_de_placa_sin_servicio_adicional_no_sale_a_la_red()
    {
        $this->enableApidocs(false);

        $this->api('GET', 'service/placa/ABC123')->assertOk()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'El servicio de consulta de placa no está disponible. Active el servicio de consultas adicionales.');

        Http::assertNotSent(fn ($request) => !str_ends_with($request->url(), '/api/publish'));
    }

    public function test_ruc_y_dni_directos_validan_longitud_sin_consultar()
    {
        $this->blackholeNetwork();

        $this->api('GET', 'services/ruc/123')->assertOk()
            ->assertJsonPath('success', false)->assertJsonPath('message', 'Ruc debe tener 11 dígitos');

        $this->api('GET', 'services/dni/123')->assertOk()
            ->assertJsonPath('success', false)->assertJsonPath('message', 'DNI tiene 8 digitos.');
    }

    public function test_tipo_de_cambio_local_y_sin_red()
    {
        $date = '2001-01-' . str_pad((string) random_int(10, 28), 2, '0', STR_PAD_LEFT);
        ExchangeRate::where('date', $date)->delete();
        ExchangeRate::create(['date' => $date, 'date_original' => $date, 'sale' => 3.456, 'sale_original' => 3.456, 'purchase' => 3.401, 'purchase_original' => 3.401]);

        $local = $this->api('GET', "services/exchange/{$date}")->assertOk()->assertJsonPath('date', $date);
        $this->assertEquals(3.456, (float) $local->json('sale'));
        $this->assertEquals(3.401, (float) $local->json('purchase'));

        // Fecha sin tipo de cambio y sin red: usa el último local con venta > 1
        $this->blackholeNetwork();
        $missing = '2000-02-' . str_pad((string) random_int(10, 28), 2, '0', STR_PAD_LEFT);
        ExchangeRate::where('date', $missing)->delete();
        $latest = ExchangeRate::where('sale', '>', 1)->orderByDesc('date')->first();

        $response = $this->api('GET', "services/exchange/{$missing}")->assertOk()->assertJsonPath('date', $missing);
        $this->assertEquals((float) $latest->sale, (float) $response->json('sale'));
        $this->assertFalse(ExchangeRate::where('date', $missing)->exists(), 'No debe inventar un tipo de cambio para la fecha');
    }

    public function test_estado_cdr_valida_y_no_encuentra()
    {
        $this->api('POST', 'services/consult_cdr_status', [])->assertStatus(422);

        $this->api('POST', 'services/consult_cdr_status', [
            'codigo_tipo_documento' => '01', 'serie_documento' => 'FZZZ', 'numero_documento' => 99999999,
        ])->assertOk()->assertJsonPath('success', false)->assertJsonPath('message', 'Documento no encontrado');
    }

    public function test_validar_cpe_sin_acceso_a_sunat_responde_error_controlado()
    {
        $this->blackholeNetwork();

        $response = $this->api('POST', 'services/validate_cpe', [
            'numero_ruc_emisor' => '20123456789', 'codigo_tipo_documento' => '01', 'serie_documento' => 'F001',
            'numero_documento' => 1, 'fecha_de_emision' => date('Y-m-d'), 'total' => 118,
        ])->assertOk()->assertJsonPath('success', false);
        $this->assertNotEmpty($response->json('data.message'));
    }

    public function test_validar_documento_requiere_datos_y_sin_sunat_no_valida()
    {
        $this->api('POST', 'documents/validate-document', ['series' => 'F001'])->assertStatus(422);

        $this->blackholeNetwork();
        $response = $this->api('POST', 'documents/validate-document', [
            'series' => 'F001', 'document_type_id' => '01', 'number' => 1, 'date_of_issue' => date('Y-m-d'), 'total' => 118,
        ]);
        $this->assertNotTrue($response->json('success'), 'Sin acceso a SUNAT no puede dar el comprobante por validado: ' . $response->getContent());
        $this->assertNotEmpty($response->json('message'));
    }

    public function test_busqueda_publica_de_comprobante()
    {
        $hostname = app(\Hyn\Tenancy\Contracts\CurrentHostname::class);
        $customer = Person::create([
            'type' => 'customers', 'identity_document_type_id' => '1', 'number' => (string) random_int(40000000, 49999999),
            'name' => 'TEST CLIENTE CONSULTA ' . Str::upper(Str::random(4)), 'country_id' => 'PE',
        ]);
        $document = $this->newDocument($this->user, 118, null, ['customer_id' => $customer->id, 'customer' => $this->customerJson($customer)]);

        $query = [
            'tenant_slug' => $hostname->fqdn,
            'series' => $document->series, 'number' => (string) $document->number,
            'customer_number' => $customer->number, 'total' => 118, 'date_of_issue' => $document->date_of_issue->format('Y-m-d'),
        ];

        $this->app['auth']->forgetGuards();
        $this->postJson('/api/consultas/search', $query)->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.number', "{$document->series}-{$document->number}")
            ->assertJsonPath('data.0.total', '118.00')
            ->assertJsonPath('data.0.download_pdf', "//{$hostname->fqdn}/downloads/document/pdf/{$document->external_id}");

        // Total que no coincide: no revela el comprobante
        $this->postJson('/api/consultas/search', array_merge($query, ['total' => 50]))->assertOk()
            ->assertJsonPath('success', false)->assertJsonPath('data', null);

        $this->postJson('/api/consultas/search', ['series' => 'B001'])->assertStatus(422);
    }
}
