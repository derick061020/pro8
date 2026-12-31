<?php

namespace Modules\Hotel\Http\Controllers;

use App\Http\Controllers\Tenant\WhatsappEvolutionController;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Services\GuestBot\GuestBotChat;
use Modules\Hotel\Services\GuestBot\GuestBotConfig;
use Modules\Hotel\Services\GuestBot\GuestBotEngine;

/**
 * Hoteles → Mensajes de WhatsApp (Junior 31/12): ver y contestar desde el sistema lo que
 * escriben los clientes al número del hotel. Usa las tablas del asistente (hotel_bot_chats /
 * hotel_bot_messages); el webhook guarda los mensajes aunque el asistente con IA esté apagado.
 * Lo leído se guarda en caché por chat (sin columnas nuevas).
 */
class HotelWhatsappInboxController extends Controller
{
    private function ready(): bool
    {
        try {
            return Schema::connection('tenant')->hasTable('hotel_bot_chats') && GuestBotConfig::hasColumn();
        } catch (\Throwable $e) {
            return false;
        }
    }

    private function readKey(int $chatId): string
    {
        return 'wa-inbox-read:' . DB::connection('tenant')->getDatabaseName() . ':' . $chatId;
    }

    private function isAdmin(): bool
    {
        return optional(auth()->user())->type === 'admin';
    }

    /**
     * Número por sucursal: cada sucursal ve los chats de su número y los del principal.
     * $branch = 'all' muestra todo. Devuelve [instancias a ocultar] (vacío = sin filtro).
     */
    private function hiddenInstances($branch): array
    {
        $map = WhatsappEvolutionController::branchInstances();
        if (!$map || $branch === 'all' || !Schema::connection('tenant')->hasColumn('hotel_bot_chats', 'wa_instance')) {
            return [];
        }
        $branch = ($branch === null || $branch === '') ? optional(auth()->user())->establishment_id : (int) $branch;

        return array_values(array_filter($map, function ($instance, $establishmentId) use ($branch) {
            return (int) $establishmentId !== (int) $branch;
        }, ARRAY_FILTER_USE_BOTH));
    }

    private function scopeBranch($query, $branch, string $column = 'wa_instance')
    {
        $hidden = $this->hiddenInstances($branch);
        if ($hidden) {
            $query->where(function ($q) use ($hidden, $column) {
                $q->whereNull($column)->orWhereNotIn($column, $hidden);
            });
        }

        return $query;
    }

    private function branchLabel($chat): ?string
    {
        if (!WhatsappEvolutionController::branchInstances()) {
            return null;
        }
        $id = WhatsappEvolutionController::establishmentForInstance($chat->wa_instance ?? null);
        static $names = null;
        if ($names === null) {
            $names = DB::connection('tenant')->table('establishments')->pluck('description', 'id')->all();
        }

        return $id ? ($names[$id] ?? 'Sucursal') : 'Número principal';
    }

    public function index()
    {
        return view('hotel::whatsapp-inbox.index');
    }

    public function settings()
    {
        $config = $this->ready() ? GuestBotConfig::current() : GuestBotConfig::DEFAULTS;
        $wa = app(WhatsappEvolutionController::class);

        return [
            'success'              => true,
            'ready'                => $this->ready(),
            'is_admin'             => $this->isAdmin(),
            'inbox_enabled'        => (bool) $config['inbox_enabled'],
            'inbox_only_customers' => (bool) $config['inbox_only_customers'],
            'bot_enabled'          => (bool) $config['enabled'],
            'whatsapp_ready'       => $wa->isReady(),
            // número por sucursal: selector "Ver chats de…"
            'multi'                => (bool) WhatsappEvolutionController::branchInstances(),
            'user_branch'          => optional(auth()->user())->establishment_id,
            'branches'             => DB::connection('tenant')->table('establishments')->orderBy('id')->get(['id', 'description as name']),
        ];
    }

    public function saveSettings(Request $request)
    {
        if (!$this->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede cambiar esto.'], 403);
        }
        if (!$this->ready()) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos de esta empresa.'];
        }
        GuestBotConfig::save([
            'inbox_enabled'        => $request->boolean('inbox_enabled'),
            'inbox_only_customers' => $request->boolean('inbox_only_customers', true),
        ]);
        // El webhook de Evolution es el mismo del asistente: debe estar conectado
        GuestBotConfig::webhookToken();

        return ['success' => true, 'message' => 'Guardado'];
    }

    public function chats(Request $request)
    {
        if (!$this->ready()) {
            return ['success' => true, 'records' => []];
        }
        $search = trim((string) $request->input('search', ''));
        $db = DB::connection('tenant');
        $chats = $this->scopeBranch(GuestBotChat::query(), $request->input('branch'))
            ->whereExists(function ($q) {
                $q->selectRaw('1')->from('hotel_bot_messages')->whereColumn('hotel_bot_messages.hotel_bot_chat_id', 'hotel_bot_chats.id');
            })
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($w) use ($search) {
                    $w->where('name', 'like', "%{$search}%")->orWhere('phone', 'like', '%' . preg_replace('/\D/', '', $search) . '%');
                });
            })
            ->orderByRaw('GREATEST(COALESCE(last_in_at, created_at), COALESCE(last_out_at, created_at)) DESC')
            ->limit(80)->get();

        $records = $chats->map(function ($chat) use ($db) {
            $last = $db->table('hotel_bot_messages')->where('hotel_bot_chat_id', $chat->id)->orderByDesc('id')->first();
            $readId = (int) Cache::get($this->readKey($chat->id), 0);
            $unread = $db->table('hotel_bot_messages')->where('hotel_bot_chat_id', $chat->id)
                ->where('direction', 'in')->where('id', '>', $readId)->count();

            return array_merge($this->guestInfo($chat), [
                'id'        => (int) $chat->id,
                'name'      => $chat->name,
                'phone'     => $chat->phone,
                'branch'    => $this->branchLabel($chat),
                'unread'    => $unread,
                'last_text' => $last ? $this->preview($last) : '',
                'last_at'   => $last ? Carbon::parse($last->created_at)->format('Y-m-d H:i') : null,
            ]);
        })->values();

        return ['success' => true, 'records' => $records];
    }

    public function messages($id)
    {
        $chat = GuestBotChat::findOrFail($id);
        $rows = DB::connection('tenant')->table('hotel_bot_messages')->where('hotel_bot_chat_id', $chat->id)
            ->orderByDesc('id')->limit(300)->get()->reverse()->values();
        $lastId = (int) ($rows->last()->id ?? 0);
        if ($lastId) {
            Cache::forever($this->readKey($chat->id), $lastId);
        }

        return [
            'success'  => true,
            'chat'     => array_merge($this->guestInfo($chat), ['id' => (int) $chat->id, 'name' => $chat->name, 'phone' => $chat->phone, 'branch' => $this->branchLabel($chat)]),
            'messages' => $rows->map(function ($m) {
                return [
                    'id'        => (int) $m->id,
                    'direction' => $m->direction,
                    'type'      => $m->type,
                    'body'      => $this->preview($m, false),
                    'at'        => Carbon::parse($m->created_at)->format('Y-m-d H:i'),
                ];
            }),
        ];
    }

    public function send(Request $request, $id)
    {
        $request->validate(['text' => 'required|string|max:4000']);
        $chat = GuestBotChat::findOrFail($id);
        $wa = app(WhatsappEvolutionController::class);
        if (!$wa->isReady()) {
            return ['success' => false, 'message' => 'El WhatsApp del sistema no está conectado (Configuración → WhatsApp).'];
        }
        $text = trim($request->input('text'));
        // El eco del webhook (fromMe) no debe anotarse otra vez como aviso del sistema
        foreach ([$chat->phone, $chat->jid] as $value) {
            $short = GuestBotConfig::short(explode('@', (string) $value)[0]);
            if ($short !== '') {
                Cache::put('wa-inbox-staff:' . $short, 1, now()->addSeconds(40));
            }
        }
        // se contesta por el mismo número (sucursal) al que escribió el cliente
        $wa->forInstance($chat->wa_instance ?? null);
        $result = $wa->sendToChat($chat->jid ?: $chat->phone, $text);
        if (empty($result['success'])) {
            return ['success' => false, 'message' => $result['message'] ?? 'No se pudo enviar.'];
        }
        GuestBotEngine::log($chat, 'staff', 'text', $text, $result['id'] ?? null, true);
        $chat->last_out_at = now();
        $chat->save();

        return ['success' => true];
    }

    /** Borra el chat de la bandeja (solo del sistema; en el WhatsApp del celular sigue). */
    public function destroy($id)
    {
        $chat = GuestBotChat::findOrFail($id);
        DB::connection('tenant')->table('hotel_bot_messages')->where('hotel_bot_chat_id', $chat->id)->delete();
        Cache::forget($this->readKey($chat->id));
        $chat->delete();

        return ['success' => true, 'message' => 'Chat eliminado de la bandeja'];
    }

    /** Para el aviso global: mensajes de clientes que nadie ha abierto todavía. */
    public function unread(Request $request)
    {
        if (!$this->ready() || !GuestBotConfig::current()['inbox_enabled']) {
            return ['success' => true, 'enabled' => false, 'last_id' => 0, 'records' => []];
        }
        $db = DB::connection('tenant');
        $after = (int) $request->input('after', 0);
        $lastId = (int) $db->table('hotel_bot_messages')->where('direction', 'in')->max('id');
        if ($after <= 0) {
            return ['success' => true, 'enabled' => true, 'last_id' => $lastId, 'records' => []];
        }
        $rows = $this->scopeBranch($db->table('hotel_bot_messages as m')
            ->join('hotel_bot_chats as c', 'c.id', '=', 'm.hotel_bot_chat_id'), null, 'c.wa_instance')
            ->where('m.direction', 'in')->where('m.id', '>', $after)
            ->where('m.created_at', '>=', now()->subHours(6))
            ->orderBy('m.id')->limit(10)
            ->get(['m.id', 'm.type', 'm.body', 'c.id as chat_id', 'c.name', 'c.phone']);

        $guests = [];

        return [
            'success' => true,
            'enabled' => true,
            'last_id' => $lastId,
            'records' => $rows->map(function ($r) use (&$guests) {
                // habitación que ocupa el cliente, para verla en el aviso (Junior 31/12)
                if (!array_key_exists($r->chat_id, $guests)) {
                    $chat = GuestBotChat::find($r->chat_id);
                    $guests[$r->chat_id] = $chat ? $this->guestInfo($chat) : [];
                }
                $guest = $guests[$r->chat_id];

                return [
                    'id'      => (int) $r->id,
                    'chat_id' => (int) $r->chat_id,
                    'name'    => ($guest['customer'] ?? null) ?: ($r->name ?: $r->phone),
                    'room'    => $guest['room'] ?? null,
                    'output'  => $guest['output'] ?? null,
                    'text'    => $this->preview($r),
                ];
            })->values(),
        ];
    }

    private function preview($m, bool $short = true): string
    {
        $body = trim((string) ($m->body ?? ''));
        $label = ['image' => '📷 Imagen', 'audio' => '🎤 Audio'][$m->type ?? ''] ?? null;
        $text = $label ? ($body !== '' ? "{$label}: {$body}" : $label) : $body;

        return $short ? mb_strimwidth($text, 0, 90, '…') : $text;
    }

    /** Si el cliente está hospedado ahora: habitación y salida. */
    private function guestInfo(GuestBotChat $chat): array
    {
        $short = GuestBotConfig::short($chat->phone);
        $personIds = [];
        if ($chat->person_id) {
            $personIds[] = (int) $chat->person_id;
        }
        if (strlen($short) === 9) {
            $personIds = array_merge($personIds, DB::connection('tenant')->table('persons')->where('type', 'customers')
                ->whereRaw("REPLACE(REPLACE(REPLACE(telephone, ' ', ''), '-', ''), '+', '') LIKE ?", ['%' . $short])
                ->limit(5)->pluck('id')->all());
        }
        if (!$personIds) {
            return ['customer' => null, 'room' => null, 'output' => null];
        }
        $customer = DB::connection('tenant')->table('persons')->whereIn('id', $personIds)->value('name');
        $rent = HotelRent::with('room')->where('is_reserve', false)->where('status', '!=', 'FINALIZADO')
            ->whereIn('customer_id', $personIds)->orderByDesc('id')->first();

        return [
            'customer' => $customer,
            'room'     => $rent ? optional($rent->room)->name : null,
            'output'   => $rent ? Carbon::parse($rent->output_date)->format('d/m') . ' ' . substr((string) $rent->output_time, 0, 5) : null,
        ];
    }
}
