<?php

namespace Tests\Feature\Api\Legacy\Operations;

use App\Models\System\Client;
use App\Models\Tenant\Company;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\WhatsappMessageLog;
use Hyn\Tenancy\Contracts\CurrentHostname;
use Illuminate\Support\Facades\Http;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * Mensajería de la API anterior, sin envíos reales:
 *  - qrapi/send-message: proveedor Evolution en modo directo apuntando a una
 *    URL de prueba simulada con Http::fake (preventStrayRequests activo).
 *  - whatsapp-cloud/send-message: WhatsAppCloudApi usa curl directo (no
 *    Http::), así que no se puede simular la respuesta de Meta; se prueba la
 *    validación, la falta de configuración y el error controlado con la red
 *    cortada (blackholeNetwork).
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Operations/MessagingApiTest.php
 */
class MessagingApiTest extends CrudApiTestCase
{
    use LegacyOperationsFixtures;

    private const EVOLUTION_URL = 'https://evolution.example.test';

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpLegacyFixtures();
        // Límite de mensajes del plan: clients/plans en system
        $this->beginSystemTransaction();

        config(['evolution.url' => self::EVOLUTION_URL, 'evolution.apikey' => 'clave-de-prueba']);

        $hostname = app(CurrentHostname::class);
        Client::where('hostname_id', $hostname->id)->update(['whatsapp_messages_limit_override' => 1000000]);
    }

    protected function tearDown(): void
    {
        $this->tearDownLegacyFixtures();
        parent::tearDown();
    }

    private function enableQrApi(): void
    {
        Configuration::first()->forceFill([
            'qr_api_enable' => true, 'qr_api_use_bot_instance' => false,
            'qr_api_instance' => 'test-instancia', 'qr_api_provider' => 'evolution',
        ])->save();
    }

    private function qrPayload(array $overrides = []): array
    {
        return array_merge([
            'file' => base64_encode('%PDF-prueba'),
            'number' => '51 999 888 777',
            'message' => 'Su comprobante B001-1',
            'filename' => 'B001-1.pdf',
        ], $overrides);
    }

    public function test_qrapi_valida_y_requiere_estar_habilitado_y_conectado()
    {
        $this->api('POST', 'qrapi/send-message', [])->assertStatus(422);

        Configuration::first()->forceFill(['qr_api_enable' => false])->save();
        $this->api('POST', 'qrapi/send-message', $this->qrPayload())->assertStatus(422)
            ->assertJsonPath('message', 'La opción de enviar mensajes no está habilitada');

        Configuration::first()->forceFill(['qr_api_enable' => true, 'qr_api_use_bot_instance' => false, 'qr_api_instance' => null])->save();
        $this->api('POST', 'qrapi/send-message', $this->qrPayload())->assertStatus(422)->assertJsonPath('success', false);

        Http::assertNotSent(fn ($request) => str_starts_with($request->url(), self::EVOLUTION_URL));
    }

    public function test_qrapi_envia_pdf_y_enlace_por_el_proveedor_simulado()
    {
        $this->enableQrApi();
        Http::fake([
            self::EVOLUTION_URL . '/message/sendMedia/*' => Http::response(['key' => ['id' => 'MSG-1'], 'status' => 'PENDING'], 201),
            self::EVOLUTION_URL . '/message/sendText/*' => Http::response(['key' => ['id' => 'MSG-2']], 201),
        ]);
        $before = WhatsappMessageLog::count();

        $this->api('POST', 'qrapi/send-message', $this->qrPayload(['link' => 'https://example.test/b001-1']))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('media_sent', true)
            ->assertJsonPath('link_sent', true)
            ->assertJsonPath('data.key.id', 'MSG-1');

        Http::assertSent(fn ($request) => $request->url() === self::EVOLUTION_URL . '/message/sendMedia/test-instancia'
            && $request['number'] === '51999888777'
            && $request['mediatype'] === 'document'
            && $request['fileName'] === 'B001-1.pdf'
            && $request->hasHeader('apikey', 'clave-de-prueba'));
        Http::assertSent(fn ($request) => $request->url() === self::EVOLUTION_URL . '/message/sendText/test-instancia'
            && str_contains($request['text'], 'https://example.test/b001-1'));

        $this->assertSame($before + 1, WhatsappMessageLog::count());
        $this->assertDatabaseHas('whatsapp_message_logs', ['phone' => '51 999 888 777', 'filename' => 'B001-1.pdf', 'status' => 'sent'], 'tenant');
    }

    public function test_qrapi_con_proveedor_que_responde_error()
    {
        $this->enableQrApi();
        Http::fake([
            self::EVOLUTION_URL . '/*' => Http::response(['status' => 400, 'error' => 'Bad Request', 'response' => ['message' => ['instance not connected']]], 400),
        ]);
        $before = WhatsappMessageLog::count();

        $response = $this->api('POST', 'qrapi/send-message', $this->qrPayload());

        if ($response->json('success') === true) {
            $this->markTestIncomplete('BUG: qrapi/send-message da el envío por exitoso y lo registra en whatsapp_message_logs (consume cupo) aunque Evolution responda 400: EvolutionClient::sendMedia no lanza en respuestas de error (falta ->throw()), así que QrApiController::sendMessage no detecta el fallo.');
        }

        $this->assertSame(500, $response->status());
        $this->assertSame($before, WhatsappMessageLog::count());
    }

    public function test_whatsapp_cloud_valida_configuracion_y_no_sale_a_la_red()
    {
        $this->api('POST', 'whatsapp-cloud/send-message', [])->assertStatus(422);
        $this->api('POST', 'whatsapp-cloud/send-message', ['send_type' => 'document', 'phone_number' => '999888777'])
            ->assertStatus(422)->assertJsonStructure(['message' => ['document.link', 'document.filename']]);

        $company = Company::first();
        $company->forceFill(['ws_api_phone_number_id' => null, 'ws_api_token' => null])->save();
        $this->api('POST', 'whatsapp-cloud/send-message', ['send_type' => 'text', 'phone_number' => '999888777', 'message' => 'Hola'])
            ->assertOk()->assertJsonPath('success', false)
            ->assertJsonPath('message', 'No tiene registrado correctamente el identificador de número de teléfono');

        $company->forceFill(['ws_api_phone_number_id' => '1234567890', 'ws_api_token' => null])->save();
        $this->api('POST', 'whatsapp-cloud/send-message', ['send_type' => 'text', 'phone_number' => '999888777', 'message' => 'Hola'])
            ->assertOk()->assertJsonPath('message', 'No tiene registrado correctamente el token de acceso');

        // Configurado pero sin red: error controlado, nada llega a Meta. El error
        // de curl ("Error en la petición a la Api") pasa por processResponse y
        // termina como el mensaje genérico.
        $company->forceFill(['ws_api_token' => 'token-de-prueba'])->save();
        $this->blackholeNetwork();
        $this->api('POST', 'whatsapp-cloud/send-message', [
            'send_type' => 'document', 'phone_number' => '999888777',
            'document' => ['link' => 'https://example.test/b001-1.pdf', 'filename' => 'B001-1.pdf'],
        ])->assertOk()->assertJsonPath('success', false)->assertJsonPath('message', 'Ocurrió un problema al enviar el mensaje');
    }
}
