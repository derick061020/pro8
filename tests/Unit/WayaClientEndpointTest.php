<?php

namespace Tests\Unit;

use InvalidArgumentException;
use Modules\WhatsAppBot\Services\Waya\WayaClient;
use PHPUnit\Framework\TestCase;

/**
 * Qué URLs de Waya acepta la conexión por URL + token: las de las bandejas de
 * Evolution, WAHA y WhatsApp Cloud, que tienen el mismo contrato.
 */
class WayaClientEndpointTest extends TestCase
{
    /**
     * @dataProvider channelUrls
     */
    public function test_acepta_la_url_de_cada_tipo_de_bandeja(string $url, string $expected): void
    {
        $this->assertTrue(WayaClient::isChannelUrl($url));
        $this->assertSame($expected, WayaClient::normalizeEndpoint($url));
    }

    public static function channelUrls(): array
    {
        $base = 'https://chat.ejemplo.pe/api/v1/accounts/12/inboxes/34';

        return [
            'evolution' => ["{$base}/evolution_messages", "{$base}/evolution_messages"],
            'waha' => ["{$base}/waha_messages/", "{$base}/waha_messages"],
            'whatsapp cloud' => ["{$base}/whatsapp_cloud_messages", "{$base}/whatsapp_cloud_messages"],
            'whatsapp cloud con un endpoint puntual' => ["{$base}/whatsapp_cloud_messages/send_pdf", "{$base}/whatsapp_cloud_messages"],
        ];
    }

    public function test_rechaza_otras_rutas(): void
    {
        $this->assertFalse(WayaClient::isChannelUrl('https://chat.ejemplo.pe/api/v1/accounts/12/inboxes/34/buhotext_messages'));

        $this->expectException(InvalidArgumentException::class);
        WayaClient::normalizeEndpoint('https://chat.ejemplo.pe/api/v1/accounts/12/inboxes/34/messages');
    }
}
