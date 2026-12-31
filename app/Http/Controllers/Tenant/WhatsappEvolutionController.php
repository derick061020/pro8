<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Hyn\Tenancy\Environment;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * WhatsApp por Evolution API (v2).
 *
 * Configuración → WhatsApp: el administrador indica el servidor y la API key,
 * conecta la instancia de su empresa escaneando el QR y desde ahí las opciones
 * de comprobantes/notas de venta/cotizaciones envían el PDF como archivo
 * adjunto (sin enlace).
 *
 * El servidor y la API key pueden venir del .env (EVOLUTION_API_URL /
 * EVOLUTION_API_KEY, vía config/evolution.php) para que cada cliente solo tenga que escanear el QR.
 * La API key nunca se devuelve al navegador.
 */
class WhatsappEvolutionController extends Controller
{
    private const TIMEOUT = 30;

    /**
     * Instancia a usar en vez de la principal (número propio de una sucursal).
     * Se fija con forEstablishment() / forInstance(); sin eso todo sale por la principal.
     */
    private $instanceOverride = null;

    /** [establishment_id => instancia] por base de datos (dura lo que dura el request). */
    private static $branchCache = [];

    /** Texto que acompaña al PDF si la empresa no escribió el suyo (pedido de Junior, 2026-12-09). */
    public const DEFAULT_MESSAGE = '¡Hola! Gracias por hospedarte con nosotros. Tu comprobante electrónico {numero} ha sido generado correctamente. Te adjuntamos el archivo PDF. ¡Esperamos verte pronto!';

    public function record()
    {
        $config = $this->config();

        return [
            'url'               => ($config->wapdf_url ?? null),
            'has_key'           => !empty(($config->wapdf_api_key ?? null)),
            'instance'          => ($config->wapdf_instance ?? null) ?: $this->defaultInstance(),
            'enabled'           => (bool) ($config->wapdf_enabled ?? null),
            'message'           => ($config->wapdf_message ?? null) ?: self::DEFAULT_MESSAGE,
            'default_message'   => self::DEFAULT_MESSAGE,
            'default_server'    => (bool) (config('evolution.url') && config('evolution.apikey')),
            'is_admin'          => $this->isAdmin(),
        ];
    }

    /** Para los diálogos de envío: si el botón debe mandar por Evolution. */
    public function enabled()
    {
        $config = $this->config();

        return ['enabled' => (bool) ($config->wapdf_enabled ?? null) && !empty(($config->wapdf_instance ?? null))];
    }

    /** Guarda servidor, API key (solo si se escribe una nueva), instancia y activo/inactivo. */
    public function store(Request $request)
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede configurar WhatsApp.'], 403);
        }

        $request->validate([
            'url'      => 'nullable|url|max:255',
            'api_key'  => 'nullable|string|max:255',
            'instance' => ['nullable', 'string', 'max:60', 'regex:/^[A-Za-z0-9_-]+$/'],
            'enabled'  => 'boolean',
            'message'  => 'nullable|string|max:1000',
        ], [
            'instance.regex' => 'Use solo letras, números, guion y guion bajo.',
        ]);

        $data = [
            'wapdf_url'      => $request->filled('url') ? rtrim($request->input('url'), '/') : null,
            'wapdf_instance' => $request->input('instance') ?: $this->defaultInstance(),
            'wapdf_enabled'  => (bool) $request->input('enabled', false),
        ];
        if ($request->filled('api_key')) {
            $data['wapdf_api_key'] = Crypt::encryptString($request->input('api_key'));
        }

        if (\Illuminate\Support\Facades\Schema::connection('tenant')->hasColumn('configurations', 'wapdf_message')) {
            $message = trim((string) $request->input('message', ''));
            // Igual al predeterminado → se guarda vacío para que siga las mejoras del texto por defecto
            $data['wapdf_message'] = ($message === '' || $message === self::DEFAULT_MESSAGE) ? null : $message;
        }

        if (!\Illuminate\Support\Facades\Schema::connection('tenant')->hasColumn('configurations', 'wapdf_instance')) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos de esta empresa (migración de WhatsApp).'];
        }

        DB::connection('tenant')->table('configurations')->update($data);

        return ['success' => true, 'message' => 'Configuración de WhatsApp guardada.'];
    }

    /**
     * Crea la instancia si no existe y devuelve el QR para escanear. Si ya está
     * conectada solo devuelve el estado.
     */
    public function connect()
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede conectar WhatsApp.'], 403);
        }
        if ($error = $this->missingServer()) {
            return ['success' => false, 'message' => $error];
        }

        return $this->connectInstance($this->instance());
    }

    /** Crea la instancia si no existe y devuelve el QR; si ya está conectada, su número. */
    private function connectInstance(string $instance, ?callable $afterCreate = null): array
    {
        try {
            $state = $this->http()->get("/instance/connectionState/{$instance}");

            if ($state->status() === 404) {
                $created = $this->http()->post('/instance/create', [
                    'instanceName' => $instance,
                    'qrcode'       => true,
                    'integration'  => 'WHATSAPP-BAILEYS',
                ]);
                if (!$created->successful()) {
                    return ['success' => false, 'message' => 'No se pudo crear la instancia: ' . $this->errorText($created)];
                }
                if ($afterCreate) {
                    $afterCreate();
                }

                return [
                    'success' => true,
                    'state'   => 'connecting',
                    'qr'      => data_get($created->json(), 'qrcode.base64'),
                ];
            }

            if (!$state->successful()) {
                return ['success' => false, 'message' => 'Evolution respondió: ' . $this->errorText($state)];
            }

            if (data_get($state->json(), 'instance.state') === 'open') {
                return ['success' => true, 'state' => 'open'] + $this->profile($instance);
            }

            $qr = $this->http()->get("/instance/connect/{$instance}");
            if (!$qr->successful()) {
                return ['success' => false, 'message' => 'No se pudo generar el QR: ' . $this->errorText($qr)];
            }

            return ['success' => true, 'state' => 'connecting', 'qr' => data_get($qr->json(), 'base64')];
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'No hay conexión con el servidor de WhatsApp: ' . $e->getMessage()];
        }
    }

    /** Estado de la instancia: open (conectado), connecting (esperando QR) o close. */
    public function state()
    {
        if ($error = $this->missingServer()) {
            return ['success' => false, 'state' => 'unconfigured', 'message' => $error];
        }

        return $this->stateOf($this->instance());
    }

    private function stateOf(string $instance): array
    {
        try {
            $response = $this->http()->get("/instance/connectionState/{$instance}");
            if ($response->status() === 404) {
                return ['success' => true, 'state' => 'missing'];
            }
            if (!$response->successful()) {
                return ['success' => false, 'state' => 'error', 'message' => $this->errorText($response)];
            }
            $state = data_get($response->json(), 'instance.state', 'close');
            Cache::put('wa-state:' . $instance, $state, now()->addSeconds(60));

            return ['success' => true, 'state' => $state] + ($state === 'open' ? $this->profile($instance) : []);
        } catch (\Throwable $e) {
            return ['success' => false, 'state' => 'error', 'message' => 'No hay conexión con el servidor de WhatsApp.'];
        }
    }

    public function logout()
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede desconectar WhatsApp.'], 403);
        }
        if ($error = $this->missingServer()) {
            return ['success' => false, 'message' => $error];
        }

        try {
            $response = $this->http()->delete('/instance/logout/' . $this->instance());
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'No hay conexión con el servidor de WhatsApp.'];
        }

        return $response->successful()
            ? ['success' => true, 'message' => 'WhatsApp desconectado.']
            : ['success' => false, 'message' => $this->errorText($response)];
    }

    /**
     * Envía el mensaje y, si viene, el PDF (base64) como documento adjunto.
     */
    public function send(Request $request)
    {
        $request->validate([
            'number'   => 'required|string|max:20',
            'message'  => 'nullable|string|max:2000',
            'file'     => 'nullable|string',
            'filename' => 'nullable|string|max:150',
            'document_number' => 'nullable|string|max:60',
        ]);

        $config = $this->config();
        if (!($config->wapdf_enabled ?? null)) {
            return ['success' => false, 'message' => 'El envío por WhatsApp no está activado (Configuración → WhatsApp).'];
        }
        if ($error = $this->missingServer()) {
            return ['success' => false, 'message' => $error];
        }

        $number = $this->normalizeNumber($request->input('number'));
        if (!$number) {
            return ['success' => false, 'message' => 'Número de WhatsApp no válido.'];
        }

        // El comprobante sale por el número de la sucursal de quien lo envía (si tiene uno propio)
        $this->forEstablishment(optional(auth()->user())->establishment_id);
        $instance = $this->instance();
        $message = trim((string) $request->input('message', ''));
        // Comprobante: el texto sale de Configuración → WhatsApp ({numero}, {empresa})
        if ($request->filled('document_number')) {
            $message = $this->documentMessage($config, (string) $request->input('document_number'));
        }
        $file = (string) $request->input('file', '');
        // Quitar el prefijo data:...;base64, si el navegador lo dejó
        if (str_contains(substr($file, 0, 60), 'base64,')) {
            $file = substr($file, strpos($file, 'base64,') + 7);
        }

        try {
            if ($file !== '') {
                $filename = $request->input('filename') ?: 'comprobante.pdf';
                if (!Str::endsWith(strtolower($filename), '.pdf')) {
                    $filename .= '.pdf';
                }
                $response = $this->http(90)->post("/message/sendMedia/{$instance}", [
                    'number'    => $number,
                    'mediatype' => 'document',
                    'mimetype'  => 'application/pdf',
                    'caption'   => $message,
                    'media'     => $file,
                    'fileName'  => $filename,
                ]);
            } else {
                if ($message === '') {
                    return ['success' => false, 'message' => 'No hay nada que enviar.'];
                }
                $response = $this->http()->post("/message/sendText/{$instance}", [
                    'number' => $number,
                    'text'   => $message,
                ]);
            }
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'No hay conexión con el servidor de WhatsApp.'];
        }

        if ($response->successful()) {
            self::rememberSent($response);

            return ['success' => true, 'message' => 'Enviado por WhatsApp al +' . $number];
        }

        $text = $this->errorText($response);
        if (str_contains(strtolower($text), 'exists') || str_contains(strtolower($text), 'not found')) {
            $text = 'El número +' . $number . ' no tiene WhatsApp o la sesión está desconectada.';
        }

        return ['success' => false, 'message' => 'No se pudo enviar: ' . $text];
    }

    /**
     * Envío de texto desde el servidor (avisos automáticos del hotel: recordatorios
     * y aviso a limpieza). No depende del navegador.
     *
     * @return array{success: bool, message: string}
     */
    public function sendTextMessage(string $number, string $text, int $timeout = 15): array
    {
        $config = $this->config();
        if (!($config->wapdf_enabled ?? null)) {
            return ['success' => false, 'message' => 'WhatsApp no activado (Configuración → WhatsApp).'];
        }
        if ($error = $this->missingServer()) {
            return ['success' => false, 'message' => $error];
        }
        // Grupo de WhatsApp (…@g.us): se envía tal cual
        $to = preg_match('/^[\d-]+@g\.us$/', $number) ? $number : $this->normalizeNumber($number);
        if (!$to) {
            return ['success' => false, 'message' => 'Número no válido: ' . $number];
        }
        $text = trim($text);
        if ($text === '') {
            return ['success' => false, 'message' => 'Mensaje vacío.'];
        }

        try {
            $response = $this->http($timeout)->post('/message/sendText/' . $this->instance(), [
                'number' => $to,
                'text'   => $text,
            ]);
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'Sin conexión con el servidor de WhatsApp.'];
        }

        if ($response->successful()) {
            self::rememberSent($response);
        }

        return $response->successful()
            ? ['success' => true, 'message' => 'Enviado a ' . (strpos($to, '@') ? 'grupo' : '+' . $to), 'id' => data_get($response->json(), 'key.id')]
            : ['success' => false, 'message' => $this->errorText($response)];
    }

    // ------------------------------------------------ asistente del hotel (bot)

    /**
     * Mensajes que manda el propio sistema: sirve para distinguirlos de los que
     * escribe una persona desde el teléfono (el asistente se calla en ese chat).
     */
    public static function rememberSent($response): void
    {
        try {
            $id = data_get($response->json(), 'key.id');
            if ($id) {
                Cache::put('wa-out:' . $id, 1, now()->addDays(2));
            }
        } catch (\Throwable $e) {
        }
    }

    public static function wasSentBySystem(?string $id): bool
    {
        return $id ? Cache::has('wa-out:' . $id) : false;
    }

    /** Destino: un JID tal cual (…@lid, …@s.whatsapp.net, …@g.us) o un número. */
    private function target(string $to): ?string
    {
        return strpos($to, '@') !== false ? $to : $this->normalizeNumber($to);
    }

    /** Texto a un chat (acepta JID). */
    public function sendToChat(string $to, string $text, int $timeout = 20): array
    {
        if (!$this->isReady()) {
            return ['success' => false, 'message' => 'WhatsApp no activado.'];
        }
        $target = $this->target($to);
        if (!$target || trim($text) === '') {
            return ['success' => false, 'message' => 'Destino o mensaje vacío.'];
        }
        // Marca de "enviando" por si el aviso de Evolution llega antes que la respuesta
        Cache::put('wa-sending:' . preg_replace('/\D/', '', explode('@', $target)[0]), 1, now()->addSeconds(30));
        try {
            $response = $this->http($timeout)->post('/message/sendText/' . $this->instance(), [
                'number' => $target,
                'text'   => trim($text),
            ]);
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'Sin conexión con el servidor de WhatsApp.'];
        }
        if ($response->successful()) {
            self::rememberSent($response);

            return ['success' => true, 'id' => data_get($response->json(), 'key.id')];
        }

        return ['success' => false, 'message' => $this->errorText($response)];
    }

    /** Imagen o documento (base64) a un chat. $mediatype: image | document. */
    public function sendMediaToChat(string $to, string $mediatype, string $base64, string $mimetype, ?string $fileName = null, ?string $caption = null, int $timeout = 60): array
    {
        if (!$this->isReady()) {
            return ['success' => false, 'message' => 'WhatsApp no activado.'];
        }
        $target = $this->target($to);
        if (!$target || $base64 === '') {
            return ['success' => false, 'message' => 'Destino o archivo vacío.'];
        }
        Cache::put('wa-sending:' . preg_replace('/\D/', '', explode('@', $target)[0]), 1, now()->addSeconds(60));
        $payload = array_filter([
            'number'    => $target,
            'mediatype' => $mediatype,
            'mimetype'  => $mimetype,
            'media'     => $base64,
            'fileName'  => $fileName,
            'caption'   => $caption,
        ], function ($v) { return $v !== null && $v !== ''; });
        try {
            $response = $this->http($timeout)->post('/message/sendMedia/' . $this->instance(), $payload);
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'Sin conexión con el servidor de WhatsApp.'];
        }
        if ($response->successful()) {
            self::rememberSent($response);

            return ['success' => true, 'id' => data_get($response->json(), 'key.id')];
        }

        return ['success' => false, 'message' => $this->errorText($response)];
    }

    /** "Escribiendo…" mientras el asistente prepara la respuesta. */
    public function sendTyping(string $to, int $ms = 4000): void
    {
        try {
            $target = $this->target($to);
            if ($target) {
                $this->http(5)->post('/chat/sendPresence/' . $this->instance(), [
                    'number' => $target, 'presence' => 'composing', 'delay' => $ms,
                ]);
            }
        } catch (\Throwable $e) {
        }
    }

    /** Webhook de la instancia (mensajes y contactos hacia el asistente). */
    public function setWebhook(?string $url, array $events = ['MESSAGES_UPSERT', 'CONTACTS_UPSERT']): array
    {
        if ($error = $this->missingServer()) {
            return ['success' => false, 'message' => $error];
        }
        try {
            $response = $this->http(20)->post('/webhook/set/' . $this->instance(), [
                'webhook' => [
                    'enabled'  => (bool) $url,
                    'url'      => $url ?: 'http://localhost/disabled',
                    'byEvents' => false,
                    'base64'   => true,
                    'events'   => $events,
                ],
            ]);
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'Sin conexión con el servidor de WhatsApp.'];
        }

        // Los números de las sucursales avisan al mismo lugar (bandeja / asistente)
        if (!$this->instanceOverride && $response->successful()) {
            foreach (self::branchInstances() as $branchInstance) {
                try {
                    $branch = clone $this;
                    $branch->instanceOverride = $branchInstance;
                    $branch->setWebhook($url, $events);
                } catch (\Throwable $e) {
                }
            }
        }

        return $response->successful()
            ? ['success' => true]
            : ['success' => false, 'message' => $this->errorText($response)];
    }

    public function webhookInfo(): array
    {
        if ($this->missingServer()) {
            return [];
        }
        try {
            $response = $this->http(10)->get('/webhook/find/' . $this->instance());

            return $response->successful() ? (array) $response->json() : [];
        } catch (\Throwable $e) {
            return [];
        }
    }

    /** Número del WhatsApp conectado (solo dígitos). */
    public function connectedPhone(): ?string
    {
        $profile = $this->profile($this->instance());

        return !empty($profile['phone']) ? preg_replace('/\D/', '', $profile['phone']) : null;
    }

    /** Grupos del WhatsApp conectado: [{id, name}] (para el aviso a limpieza). */
    public function fetchGroups(): array
    {
        if ($error = $this->missingServer()) {
            return ['success' => false, 'message' => $error, 'groups' => []];
        }
        try {
            $response = $this->http(25)->get('/group/fetchAllGroups/' . $this->instance(), ['getParticipants' => 'false']);
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'Sin conexión con el servidor de WhatsApp.', 'groups' => []];
        }
        if (!$response->successful()) {
            return ['success' => false, 'message' => $this->errorText($response), 'groups' => []];
        }
        $groups = collect($response->json() ?: [])->map(function ($g) {
            return ['id' => data_get($g, 'id'), 'name' => data_get($g, 'subject') ?: data_get($g, 'id')];
        })->filter(function ($g) {
            return is_string($g['id']) && substr($g['id'], -5) === '@g.us';
        })->sortBy('name')->values();

        return ['success' => true, 'groups' => $groups];
    }

    /** ¿Está activado el envío por WhatsApp y hay servidor? */
    public function isReady(): bool
    {
        $config = $this->config();

        return (bool) ($config->wapdf_enabled ?? null) && !$this->missingServer();
    }

    // ---------------------------------------------------------------------

    private function documentMessage($config, string $number): string
    {
        $template = ($config->wapdf_message ?? null) ?: self::DEFAULT_MESSAGE;
        $company = DB::connection('tenant')->table('companies')->first();
        $companyName = $company ? ($company->trade_name ?: $company->name) : '';

        return trim(strtr($template, [
            '{numero}'  => $number,
            '{empresa}' => (string) $companyName,
        ]));
    }

    private function config()
    {
        return DB::connection('tenant')->table('configurations')->first();
    }

    private function serverUrl(): ?string
    {
        $url = ($this->config()->wapdf_url ?? null) ?: config('evolution.url');

        return $url ? rtrim($url, '/') : null;
    }

    private function apiKey(): ?string
    {
        $stored = ($this->config()->wapdf_api_key ?? null);
        if ($stored) {
            try {
                return Crypt::decryptString($stored);
            } catch (\Throwable $e) {
                return null;
            }
        }

        return config('evolution.apikey') ?: null;
    }

    private function missingServer(): ?string
    {
        if (!$this->serverUrl() || !$this->apiKey()) {
            return 'Falta configurar el servidor de WhatsApp (URL y API key) en Configuración → WhatsApp.';
        }

        return null;
    }

    private function http(int $timeout = self::TIMEOUT): PendingRequest
    {
        return Http::baseUrl($this->serverUrl())
            ->withHeaders(['apikey' => $this->apiKey()])
            ->acceptJson()
            ->timeout($timeout);
    }

    private function instance(): string
    {
        return $this->instanceOverride ?: $this->mainInstance();
    }

    /** Instancia principal de la empresa (la de Configuración → WhatsApp). */
    public function mainInstance(): string
    {
        return ($this->config()->wapdf_instance ?? null) ?: $this->defaultInstance();
    }

    /** Instancia por la que va a salir lo que se envíe con este objeto. */
    public function currentInstance(): string
    {
        return $this->instance();
    }

    // ------------------------------------------------ número por sucursal (Junior 31/12, S/ 50)

    /** [establishment_id => instancia] de las sucursales que tienen su propio número. */
    public static function branchInstances(): array
    {
        $db = DB::connection('tenant')->getDatabaseName();
        if (!array_key_exists($db, self::$branchCache)) {
            $map = [];
            try {
                if (\Illuminate\Support\Facades\Schema::connection('tenant')->hasColumn('establishments', 'wapdf_instance')) {
                    $map = DB::connection('tenant')->table('establishments')->whereNotNull('wapdf_instance')
                        ->where('wapdf_instance', '!=', '')->pluck('wapdf_instance', 'id')->all();
                }
            } catch (\Throwable $e) {
                $map = [];
            }
            self::$branchCache[$db] = $map;
        }

        return self::$branchCache[$db];
    }

    /** Sucursal dueña de una instancia (null = la principal o desconocida). */
    public static function establishmentForInstance(?string $instance): ?int
    {
        if (!$instance) {
            return null;
        }
        $id = array_search($instance, self::branchInstances(), true);

        return $id === false ? null : (int) $id;
    }

    /**
     * Enviar por el número de la sucursal si tiene uno propio y está conectado;
     * si no, por el principal ("el principal para todos").
     */
    public function forEstablishment($establishmentId): self
    {
        $this->instanceOverride = null;
        $instance = $establishmentId ? (self::branchInstances()[(int) $establishmentId] ?? null) : null;
        if ($instance && $this->isOpen($instance)) {
            $this->instanceOverride = $instance;
        }

        return $this;
    }

    /** Responder por el mismo número al que escribió el cliente (si sigue conectado). */
    public function forInstance(?string $instance): self
    {
        $this->instanceOverride = null;
        if ($instance && in_array($instance, self::branchInstances(), true) && $this->isOpen($instance)) {
            $this->instanceOverride = $instance;
        }

        return $this;
    }

    private function isOpen(string $instance): bool
    {
        $state = Cache::get('wa-state:' . $instance);
        if ($state === null) {
            if ($this->missingServer()) {
                return false;
            }
            try {
                $response = $this->http(8)->get("/instance/connectionState/{$instance}");
                $state = $response->successful() ? (string) data_get($response->json(), 'instance.state', 'close') : 'missing';
            } catch (\Throwable $e) {
                $state = 'error';
            }
            Cache::put('wa-state:' . $instance, $state, now()->addSeconds(60));
        }

        return $state === 'open';
    }

    private function branchInstanceName(int $establishmentId): string
    {
        return mb_substr($this->mainInstance(), 0, 50) . '-s' . $establishmentId;
    }

    private function branchesReady(): ?string
    {
        if (!\Illuminate\Support\Facades\Schema::connection('tenant')->hasColumn('establishments', 'wapdf_instance')) {
            return 'Falta actualizar la base de datos de esta empresa (número por sucursal).';
        }

        return $this->missingServer();
    }

    /** Sucursales con su número: estado y teléfono conectado. */
    public function branches()
    {
        if ($error = $this->branchesReady()) {
            return ['success' => false, 'message' => $error, 'records' => []];
        }
        $map = self::branchInstances();
        $main = $this->profile($this->mainInstance());
        $records = DB::connection('tenant')->table('establishments')->orderBy('id')->get(['id', 'description'])
            ->map(function ($e) use ($map) {
                $instance = $map[$e->id] ?? null;
                $row = ['id' => $e->id, 'name' => $e->description, 'instance' => $instance, 'state' => 'none', 'phone' => null];
                if ($instance) {
                    $state = $this->stateOf($instance);
                    $row['state'] = $state['state'] ?? 'error';
                    $row['phone'] = $state['phone'] ?? null;
                }

                return $row;
            })->values();

        return ['success' => true, 'records' => $records, 'main_phone' => $main['phone'] ?? null, 'is_admin' => $this->isAdmin()];
    }

    /** Crea (o reconecta) el número propio de una sucursal y devuelve el QR. */
    public function branchConnect($id)
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede conectar WhatsApp.'], 403);
        }
        if ($error = $this->branchesReady()) {
            return ['success' => false, 'message' => $error];
        }
        $establishment = DB::connection('tenant')->table('establishments')->where('id', $id)->first();
        if (!$establishment) {
            return ['success' => false, 'message' => 'Sucursal no encontrada.'];
        }
        $instance = $establishment->wapdf_instance ?: $this->branchInstanceName((int) $id);
        if (!$establishment->wapdf_instance) {
            DB::connection('tenant')->table('establishments')->where('id', $id)->update(['wapdf_instance' => $instance]);
            self::$branchCache = [];
        }
        Cache::forget('wa-state:' . $instance);

        $result = $this->connectInstance($instance, function () use ($instance) {
            $this->copyMainWebhook($instance);
        });
        // por si la instancia ya existía de antes: que avise al mismo lugar que la principal
        if (!empty($result['success']) && ($result['state'] ?? '') === 'open') {
            $this->copyMainWebhook($instance);
        }

        return $result;
    }

    public function branchState($id)
    {
        if ($error = $this->branchesReady()) {
            return ['success' => false, 'state' => 'unconfigured', 'message' => $error];
        }
        $instance = self::branchInstances()[(int) $id] ?? null;
        if (!$instance) {
            return ['success' => true, 'state' => 'none'];
        }
        $before = Cache::get('wa-state:' . $instance);
        $state = $this->stateOf($instance);
        if (($state['state'] ?? null) === 'open' && $before !== 'open') {
            // recién escaneado: los mensajes de este número también van a la bandeja
            $this->copyMainWebhook($instance);
        }

        return $state;
    }

    /** Desconecta el número de la sucursal; desde ahí vuelve a usar el principal. */
    public function branchLogout($id)
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede desconectar WhatsApp.'], 403);
        }
        if ($error = $this->branchesReady()) {
            return ['success' => false, 'message' => $error];
        }
        $instance = self::branchInstances()[(int) $id] ?? null;
        if ($instance) {
            try {
                $this->http(20)->delete('/instance/logout/' . $instance);
                $this->http(20)->delete('/instance/delete/' . $instance);
            } catch (\Throwable $e) {
            }
            Cache::forget('wa-state:' . $instance);
        }
        DB::connection('tenant')->table('establishments')->where('id', $id)->update(['wapdf_instance' => null]);
        self::$branchCache = [];

        return ['success' => true, 'message' => 'Listo: esta sucursal vuelve a usar el número principal.'];
    }

    private function copyMainWebhook(string $instance): void
    {
        try {
            $info = $this->webhookInfo();
            $url = data_get($info, 'url');
            if (!data_get($info, 'enabled') || !$url) {
                return;
            }
            $events = (array) (data_get($info, 'events') ?: ['MESSAGES_UPSERT', 'CONTACTS_UPSERT']);
            $branch = clone $this;
            $branch->instanceOverride = $instance;
            $branch->setWebhook($url, $events);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    /** Un nombre por empresa para que dos clientes no compartan instancia en el mismo servidor. */
    private function defaultInstance(): string
    {
        $website = app(Environment::class)->tenant();
        $uuid = $website ? $website->uuid : 'empresa';

        return 'fact-' . Str::slug(str_replace('tenancy_', '', $uuid), '_');
    }

    /** Número y nombre del WhatsApp conectado. */
    private function profile(string $instance): array
    {
        try {
            $response = $this->http(10)->get('/instance/fetchInstances', ['instanceName' => $instance]);
            $row = collect($response->json() ?: [])->first();
            $jid = (string) data_get($row, 'ownerJid', '');

            return [
                'phone' => $jid ? '+' . explode('@', $jid)[0] : null,
                'name'  => data_get($row, 'profileName'),
            ];
        } catch (\Throwable $e) {
            return [];
        }
    }

    /** 9 dígitos que empiezan con 9 → celular peruano; si no, se usa tal cual con su código de país. */
    private function normalizeNumber(string $number): ?string
    {
        $digits = preg_replace('/\D/', '', $number);
        if (preg_match('/^9\d{8}$/', $digits)) {
            return '51' . $digits;
        }

        return strlen($digits) >= 10 && strlen($digits) <= 15 ? $digits : null;
    }

    private function errorText(Response $response): string
    {
        $json = $response->json();
        $message = data_get($json, 'response.message', data_get($json, 'message', data_get($json, 'error')));
        if (is_array($message)) {
            $message = json_encode($message, JSON_UNESCAPED_UNICODE);
        }

        return $message ? (string) $message : ('HTTP ' . $response->status());
    }

    private function isAdmin(): bool
    {
        return optional(auth()->user())->type === 'admin';
    }
}
