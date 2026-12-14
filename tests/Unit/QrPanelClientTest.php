<?php

namespace Tests\Unit;

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;
use Modules\WhatsAppBot\Services\QrPanel\QrPanelClient;
use Modules\WhatsAppBot\Services\Waya\WayaClient;
use RuntimeException;
use Tests\TestCase;

/**
 * Fija cómo Pro9 habla con un panel de QR Api: qué URL acepta, cómo lee el
 * estado de las respuestas del panel (que no tiene endpoint de estado) y qué
 * le manda al enviar un comprobante.
 */
class QrPanelClientTest extends TestCase
{
    private const BASE = 'https://miempresa.qr.example.com';

    public function test_la_url_del_panel_se_reduce_a_su_origen(): void
    {
        $this->assertSame(self::BASE, QrPanelClient::normalizeBaseUrl('https://miempresa.qr.example.com/dashboard'));
        $this->assertSame(self::BASE, QrPanelClient::normalizeBaseUrl(' https://MiEmpresa.qr.example.com/api/message/send/pdf '));
        $this->assertSame(self::BASE, QrPanelClient::normalizeBaseUrl('miempresa.qr.example.com'));
        $this->assertSame('http://panel.example.com:8080', QrPanelClient::normalizeBaseUrl('http://panel.example.com:8080/'));
    }

    public function test_rechaza_urls_sin_host_o_con_otro_esquema(): void
    {
        foreach (['', 'ftp://panel.example.com', 'https://'] as $url) {
            try {
                QrPanelClient::normalizeBaseUrl($url);
                $this->fail("Aceptó «{$url}»");
            } catch (InvalidArgumentException $e) {
                $this->assertStringContainsString('URL', $e->getMessage());
            }
        }
    }

    public function test_solo_las_urls_de_canal_de_waya_van_a_waya(): void
    {
        $this->assertTrue(WayaClient::isChannelUrl('https://waya.example.com/api/v1/accounts/1/inboxes/5/evolution_messages'));
        $this->assertTrue(WayaClient::isChannelUrl('https://waya.example.com/api/v1/accounts/1/inboxes/5/waha_messages/send_text'));
        $this->assertFalse(WayaClient::isChannelUrl('https://miempresa.qr.example.com/dashboard'));
        $this->assertFalse(WayaClient::isChannelUrl('miempresa.qr.example.com'));
    }

    /**
     * @dataProvider estados
     */
    public function test_el_estado_sale_de_por_que_el_panel_rechaza_un_envio_vacio(int $httpStatus, string $state): void
    {
        Http::fake([self::BASE . '/api/message/send' => Http::response(['error' => 'x'], $httpStatus)]);

        $status = (new QrPanelClient(self::BASE, 'token-del-numero'))->status();

        $this->assertSame($state, $status['state']);
        Http::assertSent(fn (Request $request) => $request->hasHeader('Authorization', 'Bearer token-del-numero')
            && $request->data() === []);
    }

    public static function estados(): array
    {
        return [
            'falta el número: token válido y conectado' => [422, 'open'],
            'número desconectado' => [409, 'close'],
            'plan sin mensajes' => [403, 'unknown'],
        ];
    }

    public function test_un_token_rechazado_dice_donde_copiarlo(): void
    {
        Http::fake([self::BASE . '/api/message/send' => Http::response(['message' => 'Unauthorized Token'], 401)]);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('API Key');

        (new QrPanelClient(self::BASE, 'otro'))->status();
    }

    public function test_un_subdominio_sin_panel_no_se_confunde_con_un_token_malo(): void
    {
        Http::fake([self::BASE . '/api/message/send' => Http::response('', 503)]);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('No hay un panel de QR Api disponible en esa dirección');

        (new QrPanelClient(self::BASE, 't'))->status();
    }

    public function test_un_500_del_panel_es_el_whatsapp_del_numero_no_la_falta_de_panel(): void
    {
        Http::fake([self::BASE . '/api/message/send/pdf' => Http::response([
            'error' => ['status' => 500, 'error' => 'Internal Server Error', 'response' => ['message' => ['Error: Connection Closed']]],
            'code' => 500,
        ], 500)]);

        try {
            (new QrPanelClient(self::BASE, 't'))->sendMedia('x', '51987654321', ['mediatype' => 'document', 'media' => 'JVBERi0x']);
            $this->fail('No lanzó');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('no pudo entregar el mensaje a WhatsApp (Error: Connection Closed)', $e->getMessage());
            $this->assertStringContainsString('vuelve a escanear el QR', $e->getMessage());
            $this->assertStringNotContainsString('No hay un panel', $e->getMessage());
        }
    }

    public function test_el_comprobante_va_en_el_formato_de_documentos_del_panel(): void
    {
        Http::fake([self::BASE . '/api/message/send/pdf' => Http::response([
            'data' => ['message_type' => 'media', 'data' => ['key' => ['id' => 'ABC123']]],
        ])]);

        $response = (new QrPanelClient(self::BASE, 't'))->sendMedia('miempresa.qr.example.com', '+51 987 654 321', [
            'mediatype' => 'document',
            'mimetype' => 'application/pdf',
            'media' => 'JVBERi0x',
            'fileName' => 'F001-1.pdf',
            'caption' => 'Su comprobante F001-1',
        ]);

        $this->assertSame('ABC123', QrPanelClient::extractMessageId($response));
        Http::assertSent(fn (Request $request) => $request->data() === [
            'number' => '51987654321',
            'message' => 'Su comprobante F001-1',
            'file' => 'JVBERi0x',
            'filename' => 'F001-1.pdf',
        ]);
    }

    public function test_un_numero_desconectado_al_enviar_es_un_error_claro(): void
    {
        Http::fake([self::BASE . '/api/message/send-text' => Http::response(['error' => 'Dispositivo no esta conectado', 'code' => 409], 409)]);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('desconectado en el panel');

        (new QrPanelClient(self::BASE, 't'))->sendText('miempresa.qr.example.com', '51987654321', 'Hola');
    }

    public function test_un_numero_que_ya_no_existe_en_el_evolution_no_se_confunde_con_una_url_mala(): void
    {
        Http::fake([
            self::BASE . '/api/message/send-text' => Http::response(['error' => ['status' => 404], 'code' => 404], 404),
            self::BASE . '/api/message/send/pdf' => Http::response(['message' => 'Not Found'], 404),
        ]);
        $client = new QrPanelClient(self::BASE, 't');

        try {
            $client->sendText('x', '51987654321', 'Hola');
            $this->fail('No lanzó');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('ya no existe en el servidor de WhatsApp', $e->getMessage());
        }

        $this->expectExceptionMessage('no es la de un panel');
        $client->sendMedia('x', '51987654321', ['mediatype' => 'document', 'media' => 'JVBERi0x']);
    }

    public function test_solo_envia_pdf_y_texto(): void
    {
        Http::fake();

        $this->expectException(RuntimeException::class);

        (new QrPanelClient(self::BASE, 't'))->sendMedia('x', '51987654321', ['mediatype' => 'image', 'media' => 'x']);
    }
}
