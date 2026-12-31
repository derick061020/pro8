<?php

namespace Modules\Hotel\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Avisos de Yape (Junior, 24/12).
 *
 * En el celular Android que recibe los Yape del hotel, una app que lee notificaciones
 * (MacroDroid, gratis) manda cada notificación de Yape/Plin a
 * POST /hotel-yape/webhook/{token}. Aquí se saca el nombre y el monto, se guarda, y la
 * recepción/caja lo ve al instante (aviso con sonido en todas las pantallas) y en
 * Hoteles → Avisos de Yape.
 */
class HotelYapeController extends Controller
{
    private const TABLE = 'hotel_yape_notifications';

    private function hasTable(): bool
    {
        return Schema::connection('tenant')->hasTable(self::TABLE);
    }

    private function table()
    {
        return DB::connection('tenant')->table(self::TABLE);
    }

    /** Token del webhook (se crea la primera vez). */
    public static function token(bool $regenerate = false): string
    {
        $settings = HotelSettingsController::current();
        $token = (string) ($settings['yape_token'] ?? '');
        if ($regenerate || strlen($token) < 20) {
            $token = Str::random(40);
            HotelSettingsController::saveKeys(['yape_token' => $token]);
        }

        return $token;
    }

    private function webhookUrl(): string
    {
        return rtrim(request()->getSchemeAndHttpHost(), '/') . '/hotel-yape/webhook/' . self::token();
    }

    private function isAdmin(): bool
    {
        return optional(auth()->user())->type === 'admin';
    }

    // ------------------------------------------------------------ webhook (sin sesión)

    public function webhook(Request $request, $token)
    {
        $stored = (string) (HotelSettingsController::current()['yape_token'] ?? '');
        // si en MacroDroid pegaron algo más detrás de la URL (p. ej. {not_title}), se usa solo el token
        $token = substr((string) $token, 0, strlen($stored) ?: 40);
        if (strlen($stored) < 20 || !hash_equals($stored, (string) $token)) {
            return response()->json(['ok' => false], 401);
        }
        if (!$this->hasTable()) {
            return response()->json(['ok' => false, 'message' => 'Falta actualizar la base de datos'], 503);
        }

        // MacroDroid manda lo que se configure; se aceptan varios nombres de campo
        $title = trim((string) ($request->input('title') ?? $request->input('not_title') ?? ''));
        $text = trim((string) ($request->input('text') ?? $request->input('notification') ?? $request->input('message') ?? ''));
        $appName = trim((string) ($request->input('app') ?? $request->input('package') ?? ''));
        if ($text === '' && $title === '') {
            return response()->json(['ok' => false, 'message' => 'Sin texto'], 422);
        }

        $parsed = self::parse($title, $text, $appName);
        // "Probar acciones" de MacroDroid manda las variables sin reemplazar ([notification]):
        // se guarda como prueba para que en el sistema se vea que la conexión funciona
        if (!$parsed['amount'] && preg_match('/[\[{](not_title|notification|not_app_name|not_text)[\]}]/i', $title . ' ' . $text)) {
            $id = $this->table()->insertGetId([
                'app'         => 'prueba',
                'payer_name'  => 'PRUEBA DESDE EL CELULAR',
                'amount'      => 0,
                'raw_title'   => Str::limit($title, 1000, ''),
                'raw_text'    => 'Conexión del celular OK (prueba de MacroDroid)',
                'device'      => Str::limit((string) $request->input('device', ''), 80, ''),
                'received_at' => Carbon::now(),
                'created_at'  => Carbon::now(),
                'updated_at'  => Carbon::now(),
            ]);

            return response()->json(['ok' => true, 'test' => true, 'id' => $id]);
        }
        if (!$parsed['amount']) {
            // no es un abono (p. ej. "Yape actualizado"): se ignora sin error para la app
            return response()->json(['ok' => true, 'ignored' => true]);
        }

        // la app a veces dispara dos veces la misma notificación
        $since = Carbon::now()->subMinutes(3);
        $dup = $this->table()
            ->where('received_at', '>=', $since)
            ->where('amount', $parsed['amount'])
            ->where('raw_text', $text)
            ->exists();
        if ($dup) {
            return response()->json(['ok' => true, 'duplicate' => true]);
        }

        $id = $this->table()->insertGetId([
            'app'           => $parsed['app'],
            'payer_name'    => $parsed['name'],
            'amount'        => $parsed['amount'],
            'security_code' => $parsed['code'],
            'raw_title'     => Str::limit($title, 1000, ''),
            'raw_text'      => Str::limit($text, 2000, ''),
            'device'        => Str::limit((string) $request->input('device', ''), 80, ''),
            'received_at'   => Carbon::now(),
            'created_at'    => Carbon::now(),
            'updated_at'    => Carbon::now(),
        ]);

        return response()->json(['ok' => true, 'id' => $id]);
    }

    /**
     * Saca app, nombre, monto y código de seguridad del texto de la notificación.
     * Ejemplos: "Yape! JUAN PEREZ te envió un pago por S/ 15. El cód. de seguridad es: 123",
     * "Juan P. te yapeó S/ 10.00", "Te plinearon S/ 20.00 de María López".
     */
    public static function parse(string $title, string $text, string $appName = ''): array
    {
        $all = trim($title . ' ' . $text);
        $amount = null;
        if (preg_match('/S\/\.?\s*([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)/iu', $all, $m)) {
            $raw = $m[1];
            // "1,250.50" / "1.250,50" / "15.5" / "15,50"
            if (preg_match('/^\d{1,3}([.,]\d{3})+([.,]\d{1,2})?$/', $raw)) {
                $raw = preg_replace('/[.,](?=\d{3}(\D|$))/', '', $raw);
            }
            $amount = round((float) str_replace(',', '.', $raw), 2);
            if ($amount <= 0) {
                $amount = null;
            }
        }

        $name = null;
        $patterns = [
            '/Yape!?\s*(.+?)\s+te\s+(?:envi[oó]|yape[oó])/iu',
            '/^(.+?)\s+te\s+(?:envi[oó]|yape[oó]|plin[eé][oó])/iu',
            '/\bde\s+([A-ZÁÉÍÓÚÑ][^\d\.\n]{2,60}?)(?:\.|,|$|\s+por\b|\s+el\b)/u',
        ];
        foreach ($patterns as $p) {
            if (preg_match($p, $text, $m) || preg_match($p, $all, $m)) {
                $candidate = trim($m[1], " .:-!¡");
                $candidate = preg_replace('/^(Yape!?|Plin!?|Confirmaci[oó]n de pago)\s*/iu', '', $candidate);
                if ($candidate !== '' && mb_strlen($candidate) <= 80 && !preg_match('/S\//', $candidate)) {
                    $name = $candidate;
                    break;
                }
            }
        }

        $code = null;
        if (preg_match('/seguridad\s*(?:es)?\s*:?\s*(\d{3,6})/iu', $all, $m)) {
            $code = $m[1];
        }

        $isPlin = preg_match('/plin/iu', $all . ' ' . $appName);

        return [
            'app'    => $isPlin ? 'plin' : 'yape',
            'name'   => $name,
            'amount' => $amount,
            'code'   => $code,
        ];
    }

    // ------------------------------------------------------------ panel

    public function index()
    {
        return view('hotel::yape.index');
    }

    private function row($r): array
    {
        return [
            'id'          => (int) $r->id,
            'app'         => $r->app,
            'payer_name'  => $r->payer_name,
            'amount'      => (float) $r->amount,
            'code'        => $r->security_code,
            'text'        => $r->raw_text,
            'received_at' => $r->received_at ? Carbon::parse($r->received_at)->format('Y-m-d H:i:s') : null,
            'checked'     => (bool) $r->checked_at,
            'checked_by'  => $r->checked_by_name ?? null,
            'checked_at'  => $r->checked_at ? Carbon::parse($r->checked_at)->format('H:i') : null,
        ];
    }

    public function data(Request $request)
    {
        $enabled = (bool) (HotelSettingsController::current()['yape_alerts'] ?? true);
        if (!$this->hasTable()) {
            return ['success' => true, 'ready' => false, 'records' => [], 'enabled' => $enabled];
        }
        $date = $request->input('date') ?: Carbon::now()->toDateString();
        $branch = $this->branchParam($request);
        $reconcile = $this->safeReconcile($date, $branch);
        $hidden = array_flip($reconcile['hidden_notice_ids'] ?? []);
        $rows = $this->table()
            ->leftJoin('users', 'users.id', '=', self::TABLE . '.checked_by')
            ->whereDate(self::TABLE . '.received_at', $date)
            ->orderByDesc(self::TABLE . '.id')
            ->get([self::TABLE . '.*', 'users.name as checked_by_name']);
        // los Yape que ya cuadraron con cobros de la otra sucursal no se muestran aquí
        $records = $rows->filter(function ($r) use ($hidden) {
            return !isset($hidden[(int) $r->id]);
        })->map(function ($r) {
            return $this->row($r);
        })->values();
        unset($reconcile['hidden_notice_ids']);

        return [
            'success'   => true,
            'ready'     => true,
            'enabled'   => $enabled,
            'date'      => $date,
            'branch'    => $branch === null ? 'all' : (string) $branch,
            'branches'  => DB::connection('tenant')->table('establishments')->orderBy('id')->get(['id', 'description as name']),
            'records'   => $records,
            // los avisos de prueba no suman
            'total'     => round($records->where('app', '!=', 'prueba')->sum('amount'), 2),
            'pending'   => $records->where('checked', false)->count(),
            'is_admin'  => $this->isAdmin(),
            'webhook'   => $this->isAdmin() ? $this->webhookUrl() : null,
            // cuadre Yape ↔ cobros del hotel (si falla, la lista de avisos sigue funcionando)
            'reconcile' => $reconcile,
        ];
    }

    // ------------------------------------------------------------ cuadre Yape ↔ cobros

    /** Minutos de tolerancia entre la hora del aviso y la hora del cobro. */
    private const MATCH_MINUTES = 30;

    /**
     * Cuadre del día: cruza cada aviso de Yape/Plin con un cobro del hotel registrado con
     * método Yape/Plin, mismo monto y hora cercana (±30 min). Uno a uno, primero los más cercanos.
     * Devuelve: cuadrados, Yape recibidos sin registrar y cobros "Yape" sin aviso (posible captura falsa).
     */
    public function reconcile(Request $request)
    {
        $date = $request->input('date') ?: Carbon::now()->toDateString();
        try {
            $date = Carbon::parse($date)->toDateString();
        } catch (\Throwable $e) {
            $date = Carbon::now()->toDateString();
        }

        $result = $this->buildReconcile($date, $this->branchParam($request));
        unset($result['hidden_notice_ids']);

        return array_merge(['success' => true, 'date' => $date], $result);
    }

    /**
     * Sucursal a mostrar (Junior 31/12: cada sucursal cuadra con su propia caja).
     * Por defecto la del usuario; 'all' = todas (null).
     */
    private function branchParam(Request $request): ?int
    {
        $value = $request->input('branch');
        if ($value === 'all') {
            return null;
        }
        if ($value !== null && $value !== '' && is_numeric($value)) {
            return (int) $value;
        }
        $own = optional(auth()->user())->establishment_id;

        return $own ? (int) $own : null;
    }

    private function safeReconcile(string $date, ?int $branch = null): array
    {
        try {
            return $this->buildReconcile(Carbon::parse($date)->toDateString(), $branch);
        } catch (\Throwable $e) {
            report($e);

            return $this->emptyReconcile(false);
        }
    }

    private function emptyReconcile(bool $ready): array
    {
        return [
            'ready'            => $ready,
            'minutes'          => self::MATCH_MINUTES,
            'matched'          => [],
            'unregistered'     => [],
            'without_notice'   => [],
            'totals'           => ['matched' => 0, 'unregistered' => 0, 'without_notice' => 0],
            'counts'           => ['matched' => 0, 'unregistered' => 0, 'without_notice' => 0],
            'matched_by_notice' => (object) [],
            'hidden_notice_ids' => [],
        ];
    }

    private function buildReconcile(string $date, ?int $branch = null): array
    {
        $schema = Schema::connection('tenant');
        if (!$this->hasTable() || !$schema->hasTable('hotel_rent_item_payments') || !$schema->hasTable('hotel_rent_items')
            || !$schema->hasTable('hotel_rents') || !$schema->hasTable('payment_method_types')) {
            return $this->emptyReconcile(false);
        }

        $db = DB::connection('tenant');

        // métodos de pago Yape / Plin (por descripción, el id cambia entre empresas)
        $methods = $db->table('payment_method_types')
            ->where(function ($q) {
                $q->where('description', 'like', '%yape%')->orWhere('description', 'like', '%plin%');
            })
            ->pluck('description', 'id');
        if ($methods->isEmpty()) {
            return $this->emptyReconcile(true);
        }

        // avisos del día (sin las pruebas)
        $notices = $this->table()
            ->whereDate('received_at', $date)
            ->where('app', '!=', 'prueba')
            ->orderBy('received_at')
            ->get(['id', 'app', 'payer_name', 'amount', 'security_code', 'received_at']);

        // cobros del día (+ media hora a cada lado para los que caen cerca de medianoche)
        $from = Carbon::parse($date)->startOfDay()->subMinutes(self::MATCH_MINUTES);
        $to = Carbon::parse($date)->endOfDay()->addMinutes(self::MATCH_MINUTES);
        $hasRooms = $schema->hasTable('hotel_rooms');
        $q = $db->table('hotel_rent_item_payments as p')
            ->join('hotel_rent_items as i', 'i.id', '=', 'p.hotel_rent_item_id')
            ->join('hotel_rents as r', 'r.id', '=', 'i.hotel_rent_id')
            ->whereIn('p.payment_method_type_id', $methods->keys()->all())
            ->whereBetween('p.date_of_payment', [$from->format('Y-m-d H:i:s'), $to->format('Y-m-d H:i:s')])
            ->orderBy('p.date_of_payment');
        $cols = ['p.id', 'p.date_of_payment', 'p.payment_method_type_id', 'p.reference', 'p.change', 'p.payment',
            'i.hotel_rent_id', 'r.customer'];
        if ($hasRooms) {
            $q->leftJoin('hotel_rooms as h', 'h.id', '=', 'r.hotel_room_id');
            $cols[] = 'h.name as room_name';
            $cols[] = 'h.establishment_id as room_branch';
        }
        if ($schema->hasColumn('hotel_rents', 'establishment_id')) {
            $cols[] = 'r.establishment_id as rent_branch';
        }
        $payments = $q->get($cols)->map(function ($p) use ($methods, $date) {
            $at = Carbon::parse($p->date_of_payment);
            $customer = is_string($p->customer) ? json_decode($p->customer) : $p->customer;
            $amount = round((float) $p->payment - (float) ($p->change ?? 0), 2);

            return (object) [
                'id'          => (int) $p->id,
                'at'          => $at,
                // algunos cobros se guardan solo con fecha (00:00:00): la hora no se conoce
                'no_time'     => $at->format('H:i:s') === '00:00:00',
                'on_date'     => $at->toDateString() === $date,
                'amount'      => $amount,
                'gross'       => round((float) $p->payment, 2),
                'method'      => $methods[$p->payment_method_type_id] ?? '',
                'reference'   => $p->reference,
                'rent_id'     => (int) $p->hotel_rent_id,
                'room'        => $p->room_name ?? null,
                'branch'      => (int) (($p->room_branch ?? null) ?: ($p->rent_branch ?? 0)),
                'customer'    => $customer->name ?? null,
            ];
        });

        $sameAmount = function ($n, $p) {
            $a = (float) $n->amount;

            return abs($a - $p->amount) < 0.01 || abs($a - $p->gross) < 0.01;
        };

        // pares candidatos: mismo monto y hora dentro de la tolerancia
        $pairs = [];
        foreach ($notices as $n) {
            $nAt = Carbon::parse($n->received_at);
            foreach ($payments as $p) {
                if (!$sameAmount($n, $p)) {
                    continue;
                }
                if ($p->no_time) {
                    // sin hora: solo si es del mismo día; va después de los que sí tienen hora
                    if ($p->on_date) {
                        $pairs[] = [$n, $p, 100000 + abs($nAt->diffInSeconds($p->at, false))];
                    }
                    continue;
                }
                $diff = abs($nAt->diffInSeconds($p->at, false));
                if ($diff <= self::MATCH_MINUTES * 60) {
                    $pairs[] = [$n, $p, $diff];
                }
            }
        }
        usort($pairs, function ($a, $b) {
            return $a[2] <=> $b[2];
        });

        $usedN = [];
        $usedP = [];
        $matched = [];
        $byNotice = [];
        foreach ($pairs as [$n, $p, $diff]) {
            if (isset($usedN[$n->id]) || isset($usedP[$p->id])) {
                continue;
            }
            $usedN[$n->id] = true;
            $usedP[$p->id] = true;
            $matched[] = [
                'notice'       => $this->noticeRow($n),
                'payment'      => $this->paymentRow($p),
                'diff_minutes' => $p->no_time ? null : (int) round(abs(Carbon::parse($n->received_at)->diffInSeconds($p->at, false)) / 60),
            ];
            $byNotice[$n->id] = $p->room ?: ('reserva #' . $p->rent_id);
        }

        // Un solo Yape que paga varias habitaciones (Junior 31/12: S/ 80 = hab. 5 + hab. 7):
        // si el aviso no cuadró con un cobro, se busca una combinación de 2 a 4 cobros sueltos
        // dentro de la misma media hora que sumen exactamente el monto.
        foreach ($notices as $n) {
            if (isset($usedN[$n->id])) {
                continue;
            }
            $nAt = Carbon::parse($n->received_at);
            $cands = $payments->filter(function ($p) use ($usedP, $nAt, $n) {
                return !isset($usedP[$p->id]) && !$p->no_time && $p->amount > 0 && $p->amount < (float) $n->amount
                    && abs($nAt->diffInSeconds($p->at, false)) <= self::MATCH_MINUTES * 60;
            })->sortBy(function ($p) use ($nAt) {
                return abs($nAt->diffInSeconds($p->at, false));
            })->take(12)->values()->all();
            $combo = $this->findCombo($cands, (float) $n->amount);
            if (!$combo) {
                continue;
            }
            $usedN[$n->id] = true;
            $rooms = [];
            foreach ($combo as $p) {
                $usedP[$p->id] = true;
                $matched[] = [
                    'notice'       => $this->noticeRow($n),
                    'payment'      => $this->paymentRow($p),
                    'diff_minutes' => (int) round(abs($nAt->diffInSeconds($p->at, false)) / 60),
                    'split'        => count($combo),
                ];
                $rooms[] = $p->room ?: ('reserva #' . $p->rent_id);
            }
            $byNotice[$n->id] = implode(' y ', array_unique($rooms));
        }

        // Por sucursal: el cruce se hace con todos los cobros (así un Yape de la otra sucursal
        // no aparece como "sin registrar" aquí) y después se deja solo lo de esta sucursal.
        $hiddenNotices = [];
        if ($branch !== null) {
            $noticeBranches = [];
            foreach ($matched as $m) {
                $noticeBranches[$m['notice']['id']][$m['payment']['branch']] = true;
            }
            foreach ($noticeBranches as $noticeId => $branches) {
                if (!isset($branches[$branch])) {
                    $hiddenNotices[] = (int) $noticeId;
                    unset($byNotice[$noticeId]);
                }
            }
            $matched = array_values(array_filter($matched, function ($m) use ($branch) {
                return (int) $m['payment']['branch'] === $branch;
            }));
            $payments = $payments->filter(function ($p) use ($branch) {
                return $p->branch === $branch;
            });
        } else {
            // todas las sucursales juntas: los números de habitación se repiten, se agrega la sucursal
            $names = DB::connection('tenant')->table('establishments')->pluck('description', 'id')->all();
            if (count($names) > 1) {
                $label = function ($p) use ($names) {
                    $room = $p['room'] ?: ('reserva #' . $p['rent_id']);
                    $short = trim(preg_replace('/^(HOSPEDAJE|HOTEL)\s+/i', '', (string) ($names[$p['branch']] ?? '')));

                    return $short !== '' ? $room . ' (' . $short . ')' : $room;
                };
                $rooms = [];
                foreach ($matched as $m) {
                    $rooms[$m['notice']['id']][] = $label($m['payment']);
                }
                foreach ($rooms as $noticeId => $list) {
                    $byNotice[$noticeId] = implode(' y ', array_unique($list));
                }
            }
        }

        $unregistered = $notices->filter(function ($n) use ($usedN) {
            return !isset($usedN[$n->id]);
        })->map(function ($n) {
            return $this->noticeRow($n);
        })->values();

        // solo los cobros del propio día (los de la media hora extra son para cruzar, no para reclamar)
        $withoutNotice = $payments->filter(function ($p) use ($usedP) {
            return $p->on_date && !isset($usedP[$p->id]);
        })->map(function ($p) {
            return $this->paymentRow($p);
        })->values();

        return [
            'ready'             => true,
            'minutes'           => self::MATCH_MINUTES,
            'matched'           => $matched,
            'unregistered'      => $unregistered,
            'without_notice'    => $withoutNotice,
            'totals'            => [
                'matched'        => round(collect($matched)->unique(function ($m) {
                    return $m['notice']['id'];
                })->sum(function ($m) {
                    return $m['notice']['amount'];
                }), 2),
                'unregistered'   => round($unregistered->sum('amount'), 2),
                'without_notice' => round($withoutNotice->sum('amount'), 2),
            ],
            'counts'            => [
                'matched'        => collect($matched)->pluck('notice.id')->unique()->count(),
                'unregistered'   => $unregistered->count(),
                'without_notice' => $withoutNotice->count(),
            ],
            'matched_by_notice' => (object) $byNotice,
            'hidden_notice_ids' => $hiddenNotices,
        ];
    }

    /** Combinación de 2 a 4 cobros que suma exactamente $target (o null). */
    private function findCombo(array $cands, float $target): ?array
    {
        $n = count($cands);
        $best = null;
        $walk = function ($start, $picked, $sum) use (&$walk, $cands, $n, $target, &$best) {
            if (count($picked) >= 2 && abs($sum - $target) < 0.01) {
                if ($best === null || count($picked) < count($best)) {
                    $best = $picked;
                }
                return;
            }
            if (count($picked) >= 4 || $sum > $target + 0.01 || ($best !== null && count($picked) + 1 >= count($best))) {
                return;
            }
            for ($i = $start; $i < $n; $i++) {
                $walk($i + 1, array_merge($picked, [$cands[$i]]), $sum + $cands[$i]->amount);
            }
        };
        $walk(0, [], 0.0);

        return $best;
    }

    private function noticeRow($n): array
    {
        return [
            'id'          => (int) $n->id,
            'app'         => $n->app,
            'payer_name'  => $n->payer_name,
            'amount'      => (float) $n->amount,
            'code'        => $n->security_code,
            'received_at' => $n->received_at ? Carbon::parse($n->received_at)->format('Y-m-d H:i:s') : null,
        ];
    }

    private function paymentRow($p): array
    {
        return [
            'id'       => $p->id,
            'at'       => $p->at->format('Y-m-d H:i:s'),
            'no_time'  => $p->no_time,
            'amount'   => $p->amount,
            'method'   => $p->method,
            'reference' => $p->reference,
            'rent_id'  => $p->rent_id,
            'room'     => $p->room,
            'branch'   => $p->branch,
            'customer' => $p->customer,
        ];
    }

    /** Lo nuevo desde el último id visto (el aviso global consulta cada pocos segundos). */
    public function latest(Request $request)
    {
        if (!$this->hasTable() || !(HotelSettingsController::current()['yape_alerts'] ?? true)) {
            return ['success' => true, 'enabled' => false, 'records' => [], 'last_id' => 0];
        }
        $after = (int) $request->input('after', 0);
        $lastId = (int) $this->table()->max('id');
        if ($after <= 0) {
            // primera carga: no se repiten los avisos viejos
            return ['success' => true, 'enabled' => true, 'records' => [], 'last_id' => $lastId];
        }
        $rows = $this->table()->where('id', '>', $after)
            ->where('received_at', '>=', Carbon::now()->subHours(6))
            ->orderBy('id')->limit(20)->get();

        return [
            'success' => true,
            'enabled' => true,
            'records' => $rows->map(function ($r) {
                return $this->row($r);
            })->values(),
            'last_id' => $lastId,
        ];
    }

    public function check($id)
    {
        if (!$this->hasTable()) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos.'];
        }
        $this->table()->where('id', $id)->update([
            'checked_by' => auth()->id(),
            'checked_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
        ]);

        return ['success' => true];
    }

    public function regenerate()
    {
        if (!$this->isAdmin()) {
            return ['success' => false, 'message' => 'Solo el administrador.'];
        }
        self::token(true);

        return ['success' => true, 'webhook' => $this->webhookUrl()];
    }

    /** Aviso de prueba (para comprobar que suena) sin pasar por el celular. */
    public function test()
    {
        if (!$this->isAdmin()) {
            return ['success' => false, 'message' => 'Solo el administrador.'];
        }
        if (!$this->hasTable()) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos.'];
        }
        $id = $this->table()->insertGetId([
            'app'         => 'prueba',
            'payer_name'  => 'PRUEBA DEL SISTEMA',
            'amount'      => 1,
            'raw_title'   => 'Prueba',
            'raw_text'    => 'Yape! PRUEBA DEL SISTEMA te envió un pago por S/ 1 (aviso de prueba)',
            'received_at' => Carbon::now(),
            'checked_by'  => auth()->id(),
            'checked_at'  => Carbon::now(),
            'created_at'  => Carbon::now(),
            'updated_at'  => Carbon::now(),
        ]);

        return ['success' => true, 'id' => $id];
    }
}
