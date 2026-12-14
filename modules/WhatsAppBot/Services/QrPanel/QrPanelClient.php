<?php

namespace Modules\WhatsAppBot\Services\QrPanel;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Modules\WhatsAppBot\Services\Contracts\WhatsAppProviderClientInterface;
use Modules\WhatsAppBot\Services\Waya\WayaClient;
use RuntimeException;

/**
 * Cliente del panel de QR Api (el panel de dispositivos donde cada empresa
 * tiene su subdominio, p. ej. https://miempresa.qr.dominio.com) para enviar
 * por un número que ya está conectado ahí. Es la conexión "URL + token" de los
 * facturadores anteriores: la URL es la del panel y el token es el del número,
 * que el panel muestra en la pestaña "API Key" de su detalle.
 *
 * Igual que WayaClient, el QR, la reconexión y el borrado se manejan en el
 * panel: acá solo se consulta el estado y se envía texto o PDF.
 */
class QrPanelClient implements WhatsAppProviderClientInterface
{
    private const MANAGED_IN_PANEL = 'Esta conexión se administra desde el panel de QR Api.';

    private const LIMIT_REACHED = 'El plan del panel de QR Api ya no tiene mensajes disponibles este mes.';

    public function __construct(
        private string $baseUrl,
        private string $token,
        private ?int $timeout = null,
    ) {
        $this->baseUrl = rtrim($baseUrl, '/');
        $this->timeout = $timeout ?? (int) (config('waya.timeout') ?? 30);
    }

    /**
     * El panel atiende a cada empresa en la raíz de su dominio, así que de la
     * URL que pegó el usuario (la del panel, la del dashboard o la de un
     * endpoint como …/api/message/send/pdf, que es lo que se configuraba antes)
     * solo cuenta el origen. Sin esquema se asume https.
     */
    public static function normalizeBaseUrl(string $url): string
    {
        $url = trim($url);
        if (!preg_match('#^[a-z][a-z0-9+.\-]*://#i', $url)) {
            $url = 'https://' . $url;
        }

        $parts = parse_url($url) ?: [];
        $scheme = strtolower($parts['scheme'] ?? '');
        $host = $parts['host'] ?? '';

        if (!in_array($scheme, ['http', 'https'], true) || $host === '') {
            throw new InvalidArgumentException(
                'La URL no es válida. Pega la URL del canal de Waya o la dirección de tu panel de QR Api.'
            );
        }

        if (WayaClient::isInternalHost($host) && !config('waya.allow_internal_hosts')) {
            throw new InvalidArgumentException('La URL apunta a una dirección interna. Usa la dirección pública del panel.');
        }

        return $scheme . '://' . strtolower($host) . (isset($parts['port']) ? ':' . $parts['port'] : '');
    }

    private function http(): PendingRequest
    {
        $http = Http::withToken($this->token)
            ->acceptJson()
            ->withoutRedirecting()
            ->timeout($this->timeout);

        if (app()->environment('local')) {
            $http = $http->withOptions(['verify' => false]);
        }

        return $http;
    }

    private function post(string $path, array $payload): Response
    {
        try {
            return $this->http()->post($this->baseUrl . '/api/' . $path, $payload);
        } catch (ConnectionException $e) {
            throw new RuntimeException('No se pudo conectar con el panel de QR Api. Verifica la dirección y que el panel esté en línea.');
        }
    }

    /**
     * Como en WayaClient, un error HTTP lanza excepción: el panel responde 2xx
     * solo cuando el mensaje salió.
     */
    private function request(string $path, array $payload): array
    {
        $response = $this->post($path, $payload);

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
            $response->status() === 401 => 'El panel rechazó el token. Cópialo de nuevo desde el panel: abre el número y entra a la pestaña "API Key".',
            $response->status() === 409 => 'El número está desconectado en el panel de QR Api. Reconéctalo ahí e intenta de nuevo.',
            $response->status() === 403 => self::LIMIT_REACHED,
            // Con el formato de error del panel ({error, code}) el 404 no es la
            // ruta sino el Evolution: el panel puede seguir mostrando
            // "Connected" un número cuya instancia ya no existe.
            $response->status() === 404 && $response->json('code') !== null => 'El número ya no existe en el servidor de WhatsApp del panel de QR Api, aunque el panel lo muestre conectado. Vuelve a crearlo en el panel y vincúlalo de nuevo.',
            $response->status() === 404 => 'Esa dirección no es la de un panel de QR Api. Revisa la URL.',
            $response->redirect() => 'La URL redirige a otra dirección. Usa la del panel tal como aparece en el navegador (con https).',
            // Un 5xx con el formato del panel es el Evolution que no pudo
            // entregar el mensaje (p. ej. "Connection Closed" con la sesión de
            // WhatsApp trabada en "connecting", aunque el panel la muestre
            // "Connected"): el panel existe y el número es el que falla.
            $response->serverError() && $response->json('code') !== null => 'El panel de QR Api no pudo entregar el mensaje a WhatsApp'
                . (($reason = $this->panelReason($response)) ? " ({$reason})" : '')
                . '. Si en unos minutos no se recupera, desconecta el número en el panel (detalle del número → "Disconnect") y vuelve a escanear el QR.',
            // Un subdominio sin panel da 503: el proxy del servidor no tiene a
            // quién pasarle la petición.
            in_array($response->status(), [502, 503, 504], true) => 'No hay un panel de QR Api disponible en esa dirección (HTTP ' . $response->status() . '). Revisa la URL o intenta más tarde.',
            $response->serverError() => 'El panel de QR Api tuvo un error (HTTP ' . $response->status() . '). Intenta de nuevo en unos minutos.',
            default => 'El panel de QR Api respondió: ' . $detail,
        };
    }

    /**
     * El panel reenvía tal cual el error del Evolution:
     * {error: {status, error, response: {message: [...]}}, code}.
     */
    private function panelReason(Response $response): ?string
    {
        $message = $response->json('error.response.message') ?? $response->json('error.message') ?? $response->json('error');
        if (is_array($message)) {
            $message = collect($message)->flatten()->first(fn ($m) => is_string($m) && $m !== '');
        }

        return is_string($message) && $message !== '' ? Str::limit($message, 120) : null;
    }

    /**
     * El panel no tiene un endpoint de estado: se le pide un envío sin
     * destinatario, que rechaza antes de mandar nada, y el motivo dice el
     * estado. 422 (falta el número): el token es válido y el número está
     * conectado. 409: el número está desconectado. 403: el plan se quedó sin
     * mensajes, sin decir si el número está conectado. 401: el token no es de
     * un número de ese panel. Devuelve state (open|close|unknown) y error.
     */
    public function status(): array
    {
        $response = $this->post('message/send', []);

        return match ($response->status()) {
            422 => ['state' => 'open', 'error' => null],
            409 => ['state' => 'close', 'error' => null],
            403 => ['state' => 'unknown', 'error' => self::LIMIT_REACHED],
            default => throw new RuntimeException($this->errorMessage($response)),
        };
    }

    public function createInstance(string $instance, ?string $webhookUrl = null): array
    {
        throw new RuntimeException(self::MANAGED_IN_PANEL);
    }

    public function connect(string $instance): array
    {
        throw new RuntimeException(self::MANAGED_IN_PANEL . ' Reconecta el número ahí.');
    }

    public function connectionState(string $instance): array
    {
        return ['state' => $this->status()['state']];
    }

    /**
     * El panel no dice con qué número está conectado el token.
     */
    public function fetchInstance(string $instance): array
    {
        return ['owner' => null, 'profileName' => null, 'token' => null];
    }

    public function verifyOwnership(string $instance, string $expectedNumber, string $expectedToken): array
    {
        throw new RuntimeException(self::MANAGED_IN_PANEL);
    }

    public function setWebhook(string $instance, string $url, array $events = []): array
    {
        throw new RuntimeException(self::MANAGED_IN_PANEL);
    }

    public function sendPresence(string $instance, string $number, string $presence = 'composing', int $delay = 1200): array
    {
        return [];
    }

    /**
     * A diferencia de Waya, el panel no acepta un envío con el número caído
     * (responde 409), así que no hace falta consultar el estado antes.
     */
    public function sendText(string $instance, string $number, string $text): array
    {
        return $this->request('message/send-text', [
            'number' => preg_replace('/\D/', '', $number),
            'message' => $text,
        ]);
    }

    /**
     * Traduce el shape de Evolution que usan los call-sites al formato de
     * documentos del panel ({number, file, filename, message}, con el PDF en
     * base64), el mismo que mandaban los facturadores anteriores.
     */
    public function sendMedia(string $instance, string $number, array $media): array
    {
        if (($media['mediatype'] ?? null) !== 'document') {
            throw new RuntimeException('A través del panel de QR Api solo se envían documentos PDF y texto.');
        }

        return $this->request('message/send/pdf', [
            'number' => preg_replace('/\D/', '', $number),
            'message' => $media['caption'] ?? '',
            'file' => $media['media'] ?? null,
            'filename' => $media['fileName'] ?? 'documento.pdf',
        ]);
    }

    /**
     * Nunca se borra nada en el panel: desvincular es solo local.
     */
    public function deleteInstance(string $instance): array
    {
        return [];
    }

    public function restartInstance(string $instance): array
    {
        throw new RuntimeException(self::MANAGED_IN_PANEL . ' Reinicia el número ahí.');
    }

    public static function extractQr(array $response): ?string
    {
        return null;
    }

    public static function isConnected(array $response): bool
    {
        return ($response['state'] ?? null) === 'open';
    }

    /**
     * El panel envuelve la respuesta de Evolution: {data: {message_type, data: {key: {id}}}}.
     */
    public static function extractMessageId(array $response): ?string
    {
        $id = data_get($response, 'data.data.key.id');

        return $id !== null ? (string) $id : null;
    }
}
