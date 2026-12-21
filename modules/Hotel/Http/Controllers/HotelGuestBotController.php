<?php

namespace Modules\Hotel\Http\Controllers;

use App\Http\Controllers\Tenant\WhatsappEvolutionController;
use App\Models\Tenant\Establishment;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Modules\Hotel\Services\GuestBot\GuestBotChat;
use Modules\Hotel\Services\GuestBot\GuestBotConfig;
use Modules\Hotel\Services\GuestBot\GuestBotEngine;

/**
 * Asistente de WhatsApp (bot con IA para huéspedes): webhook de Evolution y
 * pantallas de Configuración → Hotel → Asistente de WhatsApp.
 */
class HotelGuestBotController extends Controller
{
    // ----------------------------------------------------------------- webhook

    public function webhook(Request $request, $token)
    {
        if (!GuestBotConfig::hasColumn()) {
            return response()->json(['ok' => false], 404);
        }
        $stored = GuestBotConfig::raw()['webhook_token'] ?? null;
        if (!$stored || !hash_equals((string) $stored, (string) $token)) {
            return response()->json(['ok' => false], 401);
        }

        try {
            return response()->json(GuestBotEngine::handleWebhook($request->all()));
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['ok' => false]);
        }
    }

    // ------------------------------------------------------------ configuración

    private function isAdmin(): bool
    {
        return optional(auth()->user())->type === 'admin';
    }

    private function webhookUrl(): string
    {
        return rtrim(request()->getSchemeAndHttpHost(), '/') . '/hotel-bot/webhook/' . GuestBotConfig::webhookToken();
    }

    public function record()
    {
        $hasColumn = GuestBotConfig::hasColumn();
        $wa = app(WhatsappEvolutionController::class);
        $webhook = $hasColumn && $this->isAdmin() ? $wa->webhookInfo() : [];
        $url = $hasColumn ? $this->webhookUrl() : null;

        return [
            'has_column'     => $hasColumn,
            'is_admin'       => $this->isAdmin(),
            'settings'       => ['notify_phones' => (object) (array) (GuestBotConfig::current()['notify_phones'] ?? [])] + GuestBotConfig::current(),
            'has_key'        => (bool) GuestBotConfig::apiKey(),
            'whatsapp_ready' => $wa->isReady(),
            'webhook_active' => $url && !empty($webhook['enabled']) && ($webhook['url'] ?? null) === $url,
            'establishments' => Establishment::query()->orderBy('id')->get(['id', 'description']),
            'items'          => DB::connection('tenant')->table('items')->where('active', true)->where('unit_type_id', '!=', 'ZZ')
                ->where('sale_unit_price', '>', 0)->orderBy('description')->limit(500)->get(['id', 'description', 'sale_unit_price']),
            'stats'          => $hasColumn ? [
                'contacts' => DB::connection('tenant')->table('hotel_bot_contacts')->count(),
                'chats'    => DB::connection('tenant')->table('hotel_bot_chats')->count(),
                'today'    => DB::connection('tenant')->table('hotel_bot_messages')->where('direction', 'in')->where('created_at', '>=', Carbon::today())->count(),
            ] : null,
        ];
    }

    public function store(Request $request)
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede cambiar el asistente.'], 403);
        }
        if (!GuestBotConfig::hasColumn()) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos de esta empresa.'];
        }
        $data = $request->validate([
            'enabled'          => 'boolean',
            'api_key'          => 'nullable|string|max:300',
            'model'            => 'required|string|max:60',
            'bot_name'         => 'required|string|max:40',
            'info'             => 'nullable|string|max:4000',
            'payment_info'     => 'nullable|string|max:1500',
            'reservations'     => 'boolean',
            'change_dates'     => 'boolean',
            'room_service'     => 'boolean',
            'menu_item_ids'    => 'nullable|array',
            'menu_item_ids.*'  => 'integer',
            'guest_requests'   => 'boolean',
            'documents'        => 'boolean',
            'read_payments'    => 'boolean',
            'audio'            => 'boolean',
            'notify_phones'    => 'nullable|array',
            'notify_phones.*'  => 'nullable|string|max:300',
            'pause_hours'      => 'required|integer|min:1|max:168',
            'excluded_numbers' => 'nullable|string|max:5000',
            'skip_contacts'    => 'boolean',
        ]);
        $phones = [];
        foreach ((array) ($data['notify_phones'] ?? []) as $key => $list) {
            if (trim((string) $list) !== '') {
                $phones[(string) $key] = trim((string) $list);
            }
        }
        $data['notify_phones'] = $phones;
        $data['menu_item_ids'] = array_values(array_unique(array_map('intval', (array) ($data['menu_item_ids'] ?? []))));
        foreach (['info', 'payment_info', 'excluded_numbers'] as $text) {
            $data[$text] = (string) ($data[$text] ?? '');
        }
        if (!empty($data['enabled']) && empty($data['api_key']) && !GuestBotConfig::apiKey()) {
            return ['success' => false, 'message' => 'Para activar el asistente falta la API key de OpenAI.'];
        }
        GuestBotConfig::save($data);

        $message = 'Asistente guardado.';
        if (!empty($data['enabled'])) {
            $result = app(WhatsappEvolutionController::class)->setWebhook($this->webhookUrl());
            $message = !empty($result['success'])
                ? 'Asistente guardado y activado en el WhatsApp del hotel.'
                : 'Se guardó, pero no se pudo conectar con el WhatsApp: ' . ($result['message'] ?? '');
        }

        return ['success' => true, 'message' => $message];
    }

    /** Conecta el WhatsApp con el asistente (también sirve para recibir los contactos). */
    public function activate()
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador.'], 403);
        }
        $result = app(WhatsappEvolutionController::class)->setWebhook($this->webhookUrl());

        return !empty($result['success'])
            ? ['success' => true, 'message' => 'WhatsApp conectado con el asistente.']
            : ['success' => false, 'message' => 'No se pudo conectar: ' . ($result['message'] ?? '')];
    }

    public function testKey(Request $request)
    {
        $key = trim((string) $request->input('api_key')) ?: GuestBotConfig::apiKey();
        if (!$key) {
            return ['success' => false, 'message' => 'No hay API key.'];
        }
        try {
            $response = Http::timeout(20)->withToken($key)->post('https://api.openai.com/v1/chat/completions', [
                'model'      => $request->input('model') ?: (GuestBotConfig::current()['model'] ?: 'gpt-4o-mini'),
                'max_tokens' => 5,
                'messages'   => [['role' => 'user', 'content' => 'Responde solo: ok']],
            ]);
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => 'No hay conexión con OpenAI.'];
        }
        if ($response->successful()) {
            return ['success' => true, 'message' => 'La API key funciona ✅'];
        }
        $error = (string) data_get($response->json(), 'error.message', 'HTTP ' . $response->status());
        if ($response->status() === 401) {
            $error = 'La API key no es válida.';
        } elseif ($response->status() === 429) {
            $error = 'La cuenta de OpenAI no tiene saldo o superó el límite (recargue créditos en platform.openai.com → Billing).';
        }

        return ['success' => false, 'message' => $error];
    }

    // --------------------------------------------------------------- contactos

    /** Importa contactos del teléfono (archivo .vcf exportado de Contactos). */
    public function importContacts(Request $request)
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador.'], 403);
        }
        $request->validate(['file' => 'required|file|max:10240']);
        $content = (string) file_get_contents($request->file('file')->getRealPath());
        $cards = preg_split('/END:VCARD/i', $content);
        $added = 0;
        $db = DB::connection('tenant');
        foreach ($cards as $card) {
            if (!preg_match('/FN[^:]*:(.+)/i', $card, $fn)) {
                $fn = [null, ''];
            }
            preg_match_all('/^TEL[^:]*:(.+)$/im', $card, $tels);
            foreach ($tels[1] ?? [] as $tel) {
                $short = GuestBotConfig::short($tel);
                if (strlen($short) < 9 || $db->table('hotel_bot_contacts')->where('phone', $short)->exists()) {
                    continue;
                }
                $db->table('hotel_bot_contacts')->insert([
                    'phone' => $short, 'name' => mb_substr(trim(quoted_printable_decode($fn[1])), 0, 150),
                    'source' => 'vcf', 'created_at' => now(), 'updated_at' => now(),
                ]);
                $added++;
            }
        }

        return ['success' => true, 'message' => "Se agregaron {$added} contactos. El asistente no les responderá.",
            'total' => $db->table('hotel_bot_contacts')->count()];
    }

    public function clearContacts()
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador.'], 403);
        }
        DB::connection('tenant')->table('hotel_bot_contacts')->delete();

        return ['success' => true, 'message' => 'Lista de contactos vaciada.'];
    }

    // ---------------------------------------------------------- conversaciones

    public function chats(Request $request)
    {
        if (!Schema::connection('tenant')->hasTable('hotel_bot_chats')) {
            return ['chats' => []];
        }
        $search = trim((string) $request->input('search'));
        $chats = GuestBotChat::query()
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->orderByDesc(DB::raw('GREATEST(COALESCE(last_in_at, 0), COALESCE(last_out_at, 0))'))
            ->limit(60)->get();
        $last = DB::connection('tenant')->table('hotel_bot_messages')
            ->whereIn('id', DB::connection('tenant')->table('hotel_bot_messages')
                ->whereIn('hotel_bot_chat_id', $chats->pluck('id')->all() ?: [0])->where('direction', '!=', 'note')
                ->groupBy('hotel_bot_chat_id')->select(DB::raw('MAX(id)')))
            ->get()->keyBy('hotel_bot_chat_id');

        return ['chats' => $chats->map(function ($c) use ($last) {
            $m = $last[$c->id] ?? null;

            return [
                'id'           => $c->id,
                'name'         => $c->name ?: 'Sin nombre',
                'phone'        => $c->phone ? '+' . $c->phone : '',
                'excluded'     => (bool) $c->excluded,
                'paused'       => $c->paused_until && Carbon::parse($c->paused_until)->isFuture(),
                'paused_until' => $c->paused_until ? Carbon::parse($c->paused_until)->format('d/m H:i') : null,
                'pause_reason' => $c->pause_reason,
                'last'         => $m ? mb_substr((string) $m->body, 0, 90) : '',
                'last_at'      => $m ? Carbon::parse($m->created_at)->format('d/m H:i') : '',
            ];
        })];
    }

    public function chatMessages($id)
    {
        $chat = GuestBotChat::findOrFail($id);
        $messages = DB::connection('tenant')->table('hotel_bot_messages')->where('hotel_bot_chat_id', $chat->id)
            ->where('direction', '!=', 'note')->orderByDesc('id')->limit(200)->get()->reverse()->values()
            ->map(function ($m) {
                return ['direction' => $m->direction, 'type' => $m->type, 'body' => $m->body, 'at' => Carbon::parse($m->created_at)->format('d/m H:i')];
            });

        return ['chat' => ['id' => $chat->id, 'name' => $chat->name, 'phone' => $chat->phone], 'messages' => $messages];
    }

    public function chatAction(Request $request, $id)
    {
        $chat = GuestBotChat::findOrFail($id);
        $hours = max(1, (int) (GuestBotConfig::current()['pause_hours'] ?? 12));
        switch ($request->input('action')) {
            case 'pause':
                $chat->paused_until = now()->addHours($hours);
                $chat->pause_reason = 'Pausado desde el sistema por ' . optional(auth()->user())->name;
                break;
            case 'resume':
                $chat->paused_until = null;
                $chat->pause_reason = null;
                break;
            case 'exclude':
                $chat->excluded = true;
                break;
            case 'include':
                $chat->excluded = false;
                break;
            default:
                return ['success' => false, 'message' => 'Acción no válida.'];
        }
        $chat->save();

        return ['success' => true];
    }
}
