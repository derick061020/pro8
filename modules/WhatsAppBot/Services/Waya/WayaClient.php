<?php

namespace Modules\WhatsAppBot\Services\Waya;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;
use Modules\WhatsAppBot\Services\Contracts\WhatsAppProviderClientInterface;
use RuntimeException;

/**
 * Cliente de Waya (el fork de Chatwoot, antes ChatBuho) para enviar por una
 * bandeja de WhatsApp que ya está conectada ahí — de Evolution, de WAHA o de
 * la API oficial de WhatsApp (Cloud), que tienen el mismo contrato. En las de
 * Cloud, Waya decide solo si el comprobante sale como mensaje normal o con la
 * plantilla de la bandeja (la regla de Meta de las 24 horas).
 *
 * A diferencia de EvolutionClient/WahaClient no habla con el proveedor de
 * WhatsApp: le pide a Waya que cree el mensaje saliente en la bandeja y Waya
 * lo entrega por su propio canal. Por eso Pro9 no necesita credenciales del
 * servidor de WhatsApp ni compartir servidor con Waya: alcanza con la URL del
 * canal y un token de acceso, que Waya muestra en la pestaña "Documentación"
 * de la bandeja.
 *
 * La conexión (QR, reconexión, borrado) se administra en Waya, así que las
 * operaciones de ciclo de vida de la interfaz acá no aplican. Tampoco hay
 * mensajes entrantes: sirve para QrApi (solo salida), no para el bot.
 */
class WayaClient implements WhatsAppProviderClientInterface
{
    private const MANAGED_IN_WAYA = 'Esta conexión se administra desde Waya.';

    private const CHANNEL_PATH = '#^(.*/api/v1/accounts/\d+/inboxes/\d+/(?:evolution|waha|whatsapp_cloud)_messages)(?:/\w+)?/?$#';

    private ?array $status = null;

    public function __construct(
        private string $endpoint,
        private string $token,
        private ?int $timeout = null,
    ) {
        $this->endpoint = rtrim($endpoint, '/');
        $this->timeout = $timeout ?? (int) (config('waya.timeout') ?? 30);
    }

    /**
     * Deja la URL que pegó el usuario en la base del canal
     * (…/inboxes/{id}/evolution_messages, …/waha_messages o
     * …/whatsapp_cloud_messages), aceptando también
     * la de un endpoint puntual (…/send_text) tal como la muestra Waya.
     */
    public static function normalizeEndpoint(string $url): string
    {
        $parts = parse_url(trim($url)) ?: [];
        $scheme = strtolower($parts['scheme'] ?? '');
        $host = $parts['host'] ?? '';

        if (!in_array($scheme, ['http', 'https'], true) || $host === '' || !preg_match(self::CHANNEL_PATH, $parts['path'] ?? '', $match)) {
            throw new InvalidArgumentException(
                'La URL no es válida. Cópiala desde Waya: Ajustes → Bandejas → tu bandeja de WhatsApp → Documentación → "URL de la bandeja".'
            );
        }

        if (self::isInternalHost($host) && !config('waya.allow_internal_hosts')) {
            throw new InvalidArgumentException('La URL apunta a una dirección interna. Usa la dirección pública de Waya.');
        }

        return $scheme . '://' . $host . (isset($parts['port']) ? ':' . $parts['port'] : '') . $match[1];
    }

    /**
     * Si la URL es la de un canal de Waya, aunque esté incompleta en lo demás.
     * La misma pantalla acepta también la de un panel de QR Api (ver
     * QrPanelClient), que nunca tiene esta forma.
     */
    public static function isChannelUrl(string $url): bool
    {
        return (bool) preg_match(self::CHANNEL_PATH, (string) parse_url(trim($url), PHP_URL_PATH));
    }

    public static function isInternalHost(string $host): bool
    {
        $host = strtolower(trim($host, '[]'));

        if ($host === 'localhost' || str_ends_with($host, '.localhost')) {
            return true;
        }

        return filter_var($host, FILTER_VALIDATE_IP) !== false
            && filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false;
    }

    private function http(): PendingRequest
    {
        $http = Http::withHeaders(['api_access_token' => $this->token])
            ->acceptJson()
            ->withoutRedirecting()
            ->timeout($this->timeout);

        if (app()->environment('local')) {
            $http = $http->withOptions(['verify' => false]);
        }

        return $http;
    }

    /**
     * A diferencia de los otros clientes, un error HTTP acá sí lanza excepción:
     * Waya responde 2xx solo cuando aceptó el mensaje, así que el resto es un
     * envío que no salió y el call-site debe enterarse.
     */
    private function request(string $method, string $action, array $payload = []): array
    {
        try {
            $response = $this->http()->{$method}($this->endpoint . '/' . $action, $payload);
        } catch (ConnectionException $e) {
            throw new RuntimeException('No se pudo conectar con Waya. Verifica la URL de la bandeja y que Waya esté en línea.');
        }

        if (!$response->successful()) {
            throw new RuntimeException($this->errorMessage($response));
        }

        return $response->json() ?: [];
    }

    private function errorMessage(Response $response): string
    {
        $detail = $response->json('error') ?: $response->json('message');
        $detail = is_string($detail) && $detail !== '' ? $detail : 'HTTP ' . $response->status();

        return match (true) {
            $response->status() === 401 => 'Waya rechazó el token: no es válido o ese usuario no tiene acceso a la bandeja.',
            $response->status() === 404 => 'Waya no encontró esa bandeja. Revisa que la URL esté completa; si es correcta, falta actualizar Waya.',
            $response->redirect() => 'La URL redirige a otra dirección. Cópiala tal como aparece en Waya (con https).',
            default => 'Waya respondió: ' . $detail,
        };
    }

    /**
     * Estado de la bandeja en Waya: si su WhatsApp está conectado y con qué
     * número. Devuelve provider, inbox_id, inbox_name, connected, state
     * (open|connecting|close|unknown), phone_number, profile_name y error.
     */
    public function status(): array
    {
        $status = $this->request('get', 'status');
        $state = $status['state'] ?? null;

        // La respuesta viene de un servidor que eligió el tenant: el estado se
        // acota a los valores que Pro9 sabe guardar y mostrar.
        $status['state'] = in_array($state, ['open', 'connecting', 'close'], true) ? $state : 'unknown';

        return $this->status = $status;
    }

    public function createInstance(string $instance, ?string $webhookUrl = null): array
    {
        throw new RuntimeException(self::MANAGED_IN_WAYA);
    }

    public function connect(string $instance): array
    {
        throw new RuntimeException(self::MANAGED_IN_WAYA . ' Reconecta el número ahí.');
    }

    public function connectionState(string $instance): array
    {
        return ['state' => $this->status()['state'] ?? 'unknown'];
    }

    public function fetchInstance(string $instance): array
    {
        $status = $this->status ?? $this->status();

        return [
            'owner' => $status['phone_number'] ?? null,
            'profileName' => $status['profile_name'] ?? null,
            'token' => null,
        ];
    }

    public function verifyOwnership(string $instance, string $expectedNumber, string $expectedToken): array
    {
        throw new RuntimeException(self::MANAGED_IN_WAYA);
    }

    public function setWebhook(string $instance, string $url, array $events = []): array
    {
        throw new RuntimeException(self::MANAGED_IN_WAYA);
    }

    public function sendPresence(string $instance, string $number, string $presence = 'composing', int $delay = 1200): array
    {
        return [];
    }

    /**
     * Waya acepta el mensaje y lo entrega después por su canal: con el WhatsApp
     * de la bandeja caído respondería "aceptado" y el envío moriría allá sin
     * que Pro9 se entere. El estado se consulta una vez por petición para
     * fallar acá, donde el usuario lo ve. Un estado desconocido no bloquea.
     */
    private function ensureConnected(): void
    {
        $status = $this->status ?? $this->status();

        if (in_array($status['state'] ?? null, ['close', 'connecting'], true)) {
            throw new RuntimeException('El WhatsApp de la bandeja está desconectado en Waya. Reconéctalo ahí e intenta de nuevo.');
        }
    }

    public function sendText(string $instance, string $number, string $text): array
    {
        $this->ensureConnected();

        return $this->request('post', 'send_text', [
            'number' => preg_replace('/\D/', '', $number),
            'message' => $text,
        ]);
    }

    /**
     * Traduce el shape de Evolution que ya usan los call-sites
     * (mediatype/media(base64)/fileName/caption) al endpoint send_pdf de Waya.
     * Los comprobantes son el único adjunto que Pro9 manda por este canal.
     */
    public function sendMedia(string $instance, string $number, array $media): array
    {
        if (($media['mediatype'] ?? null) !== 'document') {
            throw new RuntimeException('A través de Waya solo se envían documentos PDF y texto.');
        }

        $this->ensureConnected();

        return $this->request('post', 'send_pdf', [
            'number' => preg_replace('/\D/', '', $number),
            'message' => $media['caption'] ?? '',
            'file' => $media['media'] ?? null,
            'filename' => $media['fileName'] ?? 'documento.pdf',
        ]);
    }

    /**
     * Nunca se borra nada en Waya: desvincular la bandeja es solo local.
     */
    public function deleteInstance(string $instance): array
    {
        return [];
    }

    public function restartInstance(string $instance): array
    {
        throw new RuntimeException(self::MANAGED_IN_WAYA . ' Reinicia el canal ahí.');
    }

    public static function extractQr(array $response): ?string
    {
        return null;
    }

    public static function isConnected(array $response): bool
    {
        return ($response['state'] ?? null) === 'open';
    }

    public static function extractMessageId(array $response): ?string
    {
        return isset($response['id']) ? (string) $response['id'] : null;
    }
}
