<?php

namespace Modules\Hotel\Services;

use App\Http\Controllers\Tenant\WhatsappEvolutionController;
use App\Models\Tenant\Person;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Hotel\Http\Controllers\HotelSettingsController;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Models\HotelRoom;

/**
 * Avisos automáticos del hotel por WhatsApp (Evolution, el mismo WhatsApp de
 * Configuración → WhatsApp). Se activan en Configuración → Hotel:
 *
 *  - Aviso a limpieza cuando una habitación pasa a LIMPIEZA.
 *  - Recordatorio de reserva el día anterior, desde la hora indicada.
 *  - Aviso de hora de salida N minutos antes.
 *
 * Cada envío queda en hotel_whatsapp_logs: así un recordatorio no se repite.
 * Ningún error de WhatsApp debe cortar la operación del hotel: todo va en try/catch.
 */
class HotelWhatsappNotifier
{
    /** Minutos que espera el aviso de limpieza de una salida por si se asigna quién limpia. */
    public const CLEANING_WAIT_MINUTES = 5;

    /** @var array */
    private $settings;

    public function __construct()
    {
        $this->settings = HotelSettingsController::current();
    }

    // ------------------------------------------------------------------ limpieza

    /**
     * Avisa a limpieza cuando la habitación ya quedó guardada: si hay una
     * transacción abierta espera al commit (si se revierte, no se avisa).
     */
    public static function notifyCleaning(?HotelRoom $room, ?string $cleaner = null, bool $skipIfRecent = false): void
    {
        if (!$room) {
            return;
        }
        $run = function () use ($room, $cleaner, $skipIfRecent) {
            (new self())->cleaning($room, $cleaner, $skipIfRecent);
        };
        try {
            $connection = DB::connection('tenant');
            if ($connection->transactionLevel() > 0) {
                $connection->afterCommit($run);

                return;
            }
        } catch (\Throwable $e) {
            // sin transacciones: se envía ahora
        }
        $run();
    }

    public function cleaning(?HotelRoom $room, ?string $cleaner = null, bool $skipIfRecent = false): void
    {
        try {
            if (!$room || empty($this->settings['wa_cleaning']) || !$this->hasLogTable()) {
                return;
            }
            $phones = $this->cleaningPhones($room->establishment_id);
            if (!$phones) {
                return;
            }
            // Fuera del horario del personal no se avisa en el momento: queda
            // pendiente y sale junto con las demás al empezar el horario
            // (hotel:whatsapp-reminders → pendingCleanings), o antes si se asigna.
            $cleaner = trim((string) $cleaner);
            if (!$this->withinCleaningHours()) {
                $this->log('cleaning_pending', null, $room->id, null, ['success' => false, 'message' => 'Fuera del horario de limpieza']);

                return;
            }
            // Al dar salida todavía no se sabe quién limpia: el aviso espera unos
            // minutos (pendingCleanings). Si en ese tiempo se asigna la limpieza
            // sale un solo mensaje con el nombre, en vez de dos (pedido de Junior).
            if ($cleaner === '' && !$skipIfRecent) {
                $this->log('cleaning_pending', null, $room->id, null, ['success' => false, 'message' => 'Esperando asignación']);

                return;
            }
            $recent = DB::connection('tenant')->table('hotel_whatsapp_logs')
                ->where('type', 'cleaning')->where('hotel_room_id', $room->id)
                ->where('created_at', '>=', now()->subHours(3))->exists();
            $establishment = DB::connection('tenant')->table('establishments')->where('id', $room->establishment_id)->value('description');

            if ($skipIfRecent && $recent) {
                // Ya se avisó al pasar a limpieza: solo se informa quién la hará
                // (se puede apagar en Configuración → Hotel).
                if ($cleaner === '' || empty($this->settings['wa_cleaning_assign'])) {
                    return;
                }
                $text = '👤 Habitación ' . $room->name . ' (' . $establishment . '): la limpieza la hará *' . $cleaner . '* (' . Carbon::now()->format('H:i') . ').';
            } else {
                $template = (string) $this->settings['wa_cleaning_message'];
                $text = $this->fill($template, [
                    '{habitacion}' => $room->name,
                    '{sucursal}'   => (string) $establishment,
                    '{hora}'       => Carbon::now()->format('H:i'),
                    '{limpiador}'  => $cleaner,
                ]);
                // El nombre de quien limpia sale siempre (sin tener que poner {limpiador})
                if ($cleaner !== '' && strpos($template, '{limpiador}') === false) {
                    $text .= "\n👤 Limpia: *" . $cleaner . '*';
                }
            }
            // Limpieza con el huésped todavía alojado (sigue más noches)
            $stay = $this->activeStay($room->id);
            if ($stay) {
                $text .= "\n🛏️ *Huésped continúa* (no es salida). Sale el " . $stay;
            }

            $wa = app(WhatsappEvolutionController::class);
            foreach ($phones as $phone) {
                $result = $wa->sendTextMessage($phone, $text, 8);
                $this->log('cleaning', null, $room->id, $phone, $result);
            }
        } catch (\Throwable $e) {
            report($e);
        }
    }

    /** Si la habitación tiene un huésped alojado, la fecha y hora de su salida (dd/mm HH:MM). */
    private function activeStay($roomId): ?string
    {
        $rent = DB::connection('tenant')->table('hotel_rents')
            ->where('hotel_room_id', $roomId)
            ->where('status', '!=', 'FINALIZADO')
            ->where(function ($q) {
                $q->where('is_reserve', false)->orWhereNull('is_reserve');
            })
            ->orderByDesc('id')->first(['output_date', 'output_time']);
        if (!$rent || !$rent->output_date) {
            return null;
        }
        try {
            return Carbon::parse($rent->output_date)->format('d/m') . ' a las ' . substr((string) $rent->output_time, 0, 5);
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * Al empezar el horario de limpieza: envía en un solo mensaje por sucursal
     * las habitaciones que pasaron a limpieza fuera del horario y que siguen
     * en LIMPIEZA sin haber sido avisadas. Devuelve cuántas habitaciones avisó.
     */
    public function pendingCleanings(): int
    {
        try {
            if (empty($this->settings['wa_cleaning']) || !$this->hasLogTable() || !$this->withinCleaningHours()) {
                return 0;
            }
            $db = DB::connection('tenant');
            $pending = $db->table('hotel_whatsapp_logs')
                ->where('type', 'cleaning_pending')
                ->where('created_at', '>=', now()->subDay())
                ->where('created_at', '<=', now()->subMinutes(self::CLEANING_WAIT_MINUTES))
                ->pluck('hotel_room_id')->filter()->unique()->values();
            if ($pending->isEmpty()) {
                return 0;
            }
            // Ya no pendientes (aunque no se envíe nada): no se vuelven a revisar
            $markDone = function ($roomIds) use ($db) {
                $db->table('hotel_whatsapp_logs')->where('type', 'cleaning_pending')
                    ->where('created_at', '<=', now()->subMinutes(self::CLEANING_WAIT_MINUTES))
                    ->whereIn('hotel_room_id', $roomIds)
                    ->update(['type' => 'cleaning_pending_done', 'updated_at' => now()]);
            };

            $rooms = HotelRoom::whereIn('id', $pending)->where('status', 'LIMPIEZA')->get();
            $markDone($pending->all());

            $sent = 0;
            foreach ($rooms->groupBy('establishment_id') as $establishmentId => $group) {
                // Si ya se avisó (al asignar la limpieza) no se repite
                $group = $group->filter(function ($room) use ($db) {
                    return !$db->table('hotel_whatsapp_logs')->where('type', 'cleaning')
                        ->where('hotel_room_id', $room->id)
                        ->where('created_at', '>=', now()->subHours(12))->exists();
                });
                $phones = $this->cleaningPhones($establishmentId);
                if ($group->isEmpty() || !$phones) {
                    continue;
                }
                $establishment = $db->table('establishments')->where('id', $establishmentId)->value('description');
                $lines = $group->sortBy('name', SORT_NATURAL)->map(function ($room) {
                    $stay = $this->activeStay($room->id);

                    return '• Habitación *' . $room->name . '*' . ($stay ? ' (huésped continúa, sale el ' . $stay . ')' : '');
                })->implode("\n");
                if ($group->count() === 1) {
                    // Una sola habitación: el mensaje normal de limpieza
                    $room = $group->first();
                    $stay = $this->activeStay($room->id);
                    $text = $this->fill((string) $this->settings['wa_cleaning_message'], [
                        '{habitacion}' => $room->name,
                        '{sucursal}'   => (string) $establishment,
                        '{hora}'       => Carbon::now()->format('H:i'),
                        '{limpiador}'  => '',
                    ]) . ($stay ? "\n🛏️ *Huésped continúa* (no es salida). Sale el " . $stay : '');
                } else {
                    $text = '🧹 Habitaciones pendientes de LIMPIEZA (' . $establishment . "):\n" . $lines;
                }

                $wa = app(WhatsappEvolutionController::class);
                foreach ($phones as $i => $phone) {
                    $result = $wa->sendTextMessage($phone, $text, 8);
                    foreach ($group as $room) {
                        // Un registro por habitación y número, como los avisos normales
                        $this->log('cleaning', null, $room->id, $phone, $result);
                    }
                }
                $sent += $group->count();
            }

            return $sent;
        } catch (\Throwable $e) {
            report($e);

            return 0;
        }
    }

    // ------------------------------------------------------ habitación ocupada

    /** Aviso al dueño/administrador cuando una habitación se ocupa (check-in). */
    public static function notifyOccupied(?HotelRent $rent): void
    {
        if (!$rent || $rent->is_reserve) {
            return;
        }
        $run = function () use ($rent) {
            (new self())->occupied($rent);
        };
        try {
            $connection = DB::connection('tenant');
            if ($connection->transactionLevel() > 0) {
                $connection->afterCommit($run);

                return;
            }
        } catch (\Throwable $e) {
        }
        $run();
    }

    public function occupied(HotelRent $rent): void
    {
        try {
            if (empty($this->settings['wa_occupied']) || !$this->hasLogTable()) {
                return;
            }
            $db = DB::connection('tenant');
            $rent = HotelRent::with('room')->find($rent->id) ?: $rent;
            $room = $rent->room;
            // Dueño (todas las sucursales, clave "0") + encargado de la sucursal
            $establishmentId = optional($room)->establishment_id ?: $rent->establishment_id;
            $map = (array) ($this->settings['wa_occupied_phones'] ?? []);
            $phones = $this->phoneList(($map['0'] ?? '') . ',' . ($map[(string) $establishmentId] ?? ''));
            if (!$phones) {
                return;
            }
            $customer = $rent->customer ?: (object) [];
            // El importe real está en el JSON del ítem (la columna `total` suele quedar en 0;
            // Junior 29/12: el aviso salía "total: S/ 0.00"). Los PAY son adelantos, no suman.
            $total = 0.0;
            foreach ($db->table('hotel_rent_items')->where('hotel_rent_id', $rent->id)
                ->where('type', '!=', 'PAY')->get(['item', 'total']) as $row) {
                $json = is_string($row->item) ? json_decode($row->item) : $row->item;
                $value = isset($json->total) && is_numeric($json->total) ? (float) $json->total : null;
                $total += $value !== null ? $value : (float) $row->total;
            }
            $total = round($total, 2);
            // Pagado neto (sin el vuelto) y por método: "Yape S/ 10 + Efectivo S/ 30"
            $byMethod = $db->table('hotel_rent_item_payments as p')
                ->join('hotel_rent_items as i', 'i.id', '=', 'p.hotel_rent_item_id')
                ->leftJoin('payment_method_types as m', 'm.id', '=', 'p.payment_method_type_id')
                ->where('i.hotel_rent_id', $rent->id)
                ->groupBy('m.description')
                ->selectRaw('m.description as method, SUM(p.payment - COALESCE(p.`change`, 0)) as amount')
                ->get();
            $paid = round((float) $byMethod->sum('amount'), 2);
            $methods = $byMethod->filter(function ($r) {
                return (float) $r->amount > 0;
            })->map(function ($r) {
                $amount = (float) $r->amount;
                $amount = fmod($amount, 1) == 0 ? number_format($amount, 0) : number_format($amount, 2);

                return trim(($r->method ?: 'Otro') . ' S/ ' . $amount);
            })->implode(' + ');
            $unit = ['hour' => 'hora(s)', 'month' => 'mes(es)'][$rent->rental_period_type] ?? 'noche(s)';

            $text = $this->fill((string) $this->settings['wa_occupied_message'], [
                '{habitacion}'   => optional($room)->name,
                '{sucursal}'     => (string) $db->table('establishments')->where('id', optional($room)->establishment_id ?: $rent->establishment_id)->value('description'),
                '{cliente}'      => (string) ($customer->name ?? ''),
                '{hora}'         => Carbon::now()->format('H:i'),
                '{duracion}'     => trim($rent->duration . ' ' . $unit),
                '{fecha_salida}' => $rent->output_date ? Carbon::parse($rent->output_date)->format('d/m/Y') : '',
                '{hora_salida}'  => substr((string) $rent->output_time, 0, 5),
                '{total}'        => number_format($total, 2),
                '{pagado}'       => number_format(min($paid, $total ?: $paid), 2),
                '{metodo}'       => $methods ?: 'sin pago',
                '{falta}'        => number_format(max(0, $total - $paid), 2),
                '{usuario}'      => (string) optional(auth()->user())->name,
            ]);

            $wa = app(WhatsappEvolutionController::class);
            foreach ($phones as $phone) {
                $result = $wa->sendTextMessage($phone, $text, 8);
                $this->log('occupied', $rent->id, $rent->hotel_room_id, $phone, $result);
            }
        } catch (\Throwable $e) {
            report($e);
        }
    }

    // ------------------------------------------------ bienvenida y agradecimiento

    /** Bienvenida al huésped al registrar el ingreso (WiFi, hora de salida). */
    public static function notifyWelcome(?HotelRent $rent): void
    {
        if (!$rent || $rent->is_reserve) {
            return;
        }
        self::afterCommit(function () use ($rent) {
            (new self())->welcome($rent);
        });
    }

    /** Agradecimiento al dar salida, con los puntos del cliente. */
    public static function notifyGoodbye(?HotelRent $rent, float $pointsEarned = 0): void
    {
        if (!$rent) {
            return;
        }
        self::afterCommit(function () use ($rent, $pointsEarned) {
            (new self())->goodbye($rent, $pointsEarned);
        });
    }

    private static function afterCommit(callable $run): void
    {
        try {
            $connection = DB::connection('tenant');
            if ($connection->transactionLevel() > 0) {
                $connection->afterCommit($run);

                return;
            }
        } catch (\Throwable $e) {
        }
        $run();
    }

    public function welcome(HotelRent $rent): void
    {
        try {
            if (empty($this->settings['wa_welcome']) || !$this->hasLogTable() || $this->alreadySent('welcome', $rent->id)) {
                return;
            }
            $rent = HotelRent::with('room')->find($rent->id) ?: $rent;
            // WiFi de la sucursal de la habitación (si no tiene, el WiFi general)
            $wifi = HotelSettingsController::wifiFor(optional($rent->room)->establishment_id ?: $rent->establishment_id, $this->settings);
            $this->sendToCustomer($rent, 'welcome', (string) $this->settings['wa_welcome_message'], [
                '{wifi_usuario}' => $wifi['user'],
                '{wifi_clave}'   => $wifi['password'],
            ]);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    public function goodbye(HotelRent $rent, float $pointsEarned = 0): void
    {
        try {
            if (empty($this->settings['wa_goodbye']) || !$this->hasLogTable() || $this->alreadySent('goodbye', $rent->id)) {
                return;
            }
            $rent = HotelRent::with('room')->find($rent->id) ?: $rent;
            $template = (string) $this->settings['wa_goodbye_message'];

            $configuration = \Modules\Hotel\Services\HotelPoints::configuration();
            $pointsOn = \Modules\Hotel\Services\HotelPoints::enabled($configuration);
            $balance = 0;
            if ($pointsOn && $rent->customer_id) {
                $balance = (float) Person::where('id', $rent->customer_id)->value('accumulated_points');
            }
            if (!$pointsOn || ($balance <= 0 && $pointsEarned <= 0)) {
                // sin sistema de puntos (o sin puntos): se quitan las líneas que los mencionan
                $template = implode("\n", array_filter(explode("\n", $template), function ($line) {
                    return !preg_match('/\{(puntos|puntos_ganados|puntos_soles)\}/', $line);
                }));
            }
            $value = $pointsOn ? \Modules\Sale\Services\PointSystemService::pointValue($configuration) : 0;

            $this->sendToCustomer($rent, 'goodbye', $template, [
                '{puntos}'         => $this->number($balance),
                '{puntos_ganados}' => $this->number($pointsEarned),
                '{puntos_soles}'   => number_format($balance * $value, 2),
            ]);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    private function number(float $value): string
    {
        return floor($value) == $value ? (string) (int) $value : number_format($value, 2);
    }

    /** "999 111 222, 988777666" → ['999111222', '988777666'] */
    private function phoneList(string $raw): array
    {
        $phones = array_filter(array_map(function ($p) {
            $digits = preg_replace('/\D/', '', $p);

            return strlen($digits) >= 9 ? $digits : null;
        }, preg_split('/[,;\/\n]+/', $raw)));

        return array_values(array_unique($phones));
    }

    /** ¿La hora actual está dentro del horario de limpieza? (admite horario que cruza la medianoche) */
    public function withinCleaningHours(?Carbon $at = null): bool
    {
        if (empty($this->settings['wa_cleaning_hours'])) {
            return true;
        }
        $now = ($at ?: Carbon::now())->format('H:i');
        $from = (string) ($this->settings['wa_cleaning_from'] ?? '00:00');
        $to = (string) ($this->settings['wa_cleaning_to'] ?? '23:59');

        return $from <= $to ? ($now >= $from && $now <= $to) : ($now >= $from || $now <= $to);
    }

    /** Números de limpieza de la sucursal (y los de "todas", clave 0). */
    public function cleaningPhones($establishmentId): array
    {
        // Grupo de WhatsApp elegido para la sucursal (id del grupo: ...@g.us)
        $groups = array_values(array_filter([
            ((array) ($this->settings['wa_cleaning_groups'] ?? []))[(string) $establishmentId] ?? null,
        ], function ($g) { return is_string($g) && substr($g, -5) === '@g.us'; }));

        return array_values(array_unique(array_merge($groups, $this->cleaningNumbers($establishmentId))));
    }

    private function cleaningNumbers($establishmentId): array
    {
        $map = (array) ($this->settings['wa_cleaning_phones'] ?? []);
        $raw = trim(($map[(string) $establishmentId] ?? '') . ',' . ($map['0'] ?? ''), ', ');
        $phones = array_filter(array_map(function ($p) {
            // "999 111 222" es un solo número: se quitan espacios y guiones
            $digits = preg_replace('/\D/', '', $p);

            return strlen($digits) >= 9 ? $digits : null;
        }, preg_split('/[,;\/\n]+/', $raw)));

        // Personal en su día de descanso (Usuarios → Datos personales): no se le avisa
        $resting = $this->restingPhones();
        if ($resting) {
            $phones = array_filter($phones, function ($digits) use ($resting) {
                return !in_array(substr($digits, -9), $resting, true);
            });
        }

        return array_values(array_unique($phones));
    }

    /**
     * Celulares (últimos 9 dígitos) de los usuarios que hoy descansan, según
     * users.rest_days (1 = lunes … 7 = domingo, fecha de Lima). Se compara con el
     * N° celular personal, el corporativo y el teléfono del usuario.
     */
    private function restingPhones(): array
    {
        try {
            if (!Schema::connection('tenant')->hasColumn('users', 'rest_days')) {
                return [];
            }
            $today = Carbon::now('America/Lima')->dayOfWeekIso;
            $columns = array_values(array_filter(['personal_cell_phone', 'corporate_cell_phone', 'telephone'], function ($column) {
                return Schema::connection('tenant')->hasColumn('users', $column);
            }));
            $users = DB::connection('tenant')->table('users')
                ->whereNotNull('rest_days')
                ->get(array_merge(['rest_days'], $columns));

            $phones = [];
            foreach ($users as $user) {
                $days = json_decode((string) $user->rest_days, true);
                if (!is_array($days) || !in_array($today, array_map('intval', $days), true)) {
                    continue;
                }
                foreach ($columns as $column) {
                    $digits = preg_replace('/\D/', '', (string) $user->{$column});
                    if (strlen($digits) >= 9) {
                        $phones[] = substr($digits, -9);
                    }
                }
            }

            return array_values(array_unique($phones));
        } catch (\Throwable $e) {
            report($e);

            return [];
        }
    }

    // ------------------------------------------------------------ recordatorios

    /**
     * Recordatorio de reserva: reservas que entran mañana, enviadas a partir de la
     * hora configurada. Devuelve cuántos mensajes se intentaron.
     */
    public function reservationReminders(): int
    {
        if (empty($this->settings['wa_reservation_reminder']) || !$this->hasLogTable()) {
            return 0;
        }
        if (Carbon::now()->format('H:i') < $this->settings['wa_reservation_hour']) {
            return 0;
        }

        $tomorrow = Carbon::tomorrow()->format('Y-m-d');
        $rents = HotelRent::with('room')
            ->where('is_reserve', true)
            ->where('status', '!=', 'FINALIZADO')
            ->where('input_date', $tomorrow)
            ->get();

        $sent = 0;
        foreach ($rents as $rent) {
            if ($this->alreadySent('reservation_reminder', $rent->id)) {
                continue;
            }
            $sent += $this->sendToCustomer($rent, 'reservation_reminder', $this->settings['wa_reservation_message']);
        }

        return $sent;
    }

    /** Aviso de hora de salida: huéspedes cuya salida es dentro de N minutos. */
    public function checkoutReminders(): int
    {
        if (empty($this->settings['wa_checkout_reminder']) || !$this->hasLogTable()) {
            return 0;
        }

        $now = Carbon::now();
        $limit = $now->copy()->addMinutes((int) $this->settings['wa_checkout_minutes']);

        $rents = HotelRent::with('room')
            ->where('is_reserve', false)
            ->where('status', '!=', 'FINALIZADO')
            ->whereBetween('output_date', [$now->format('Y-m-d'), $limit->format('Y-m-d')])
            ->get()
            ->filter(function (HotelRent $rent) use ($now, $limit) {
                $out = $this->outputAt($rent);

                return $out && $out->greaterThan($now) && $out->lessThanOrEqualTo($limit);
            });

        $sent = 0;
        foreach ($rents as $rent) {
            // Una vez por salida: si extienden la estadía, la nueva hora vuelve a avisar.
            $key = 'checkout_reminder:' . $rent->output_date . ' ' . substr((string) $rent->output_time, 0, 5);
            if ($this->alreadySent($key, $rent->id)) {
                continue;
            }
            $sent += $this->sendToCustomer($rent, $key, $this->settings['wa_checkout_message']);
        }

        return $sent;
    }

    // ------------------------------------------------------------------ helpers

    private function sendToCustomer(HotelRent $rent, string $type, string $template, array $extra = []): int
    {
        $phone = $this->customerPhone($rent);
        if (!$phone) {
            $this->log($type, $rent->id, $rent->hotel_room_id, null, ['success' => false, 'message' => 'El huésped no tiene celular registrado.']);

            return 0;
        }

        $customer = $rent->customer ?: (object) [];
        $company = DB::connection('tenant')->table('companies')->first();
        $text = $this->fill($template, [
            '{cliente}'      => $this->shortName($customer->name ?? ''),
            '{empresa}'      => $company ? ($company->trade_name ?: $company->name) : '',
            '{habitacion}'   => optional($rent->room)->name,
            '{fecha}'        => Carbon::parse($rent->input_date)->format('d/m/Y'),
            '{hora_ingreso}' => substr((string) $rent->input_time, 0, 5),
            '{hora_salida}'  => substr((string) $rent->output_time, 0, 5),
            '{fecha_salida}' => Carbon::parse($rent->output_date)->format('d/m/Y'),
            '{cliente_completo}' => $this->fullName($customer->name ?? ''),
        ] + $extra);

        // al huésped le escribe el número de la sucursal donde se hospeda (o el principal)
        $result = app(WhatsappEvolutionController::class)
            ->forEstablishment(optional($rent->room)->establishment_id ?: $rent->establishment_id)
            ->sendTextMessage($phone, $text);
        $this->log($type, $rent->id, $rent->hotel_room_id, $phone, $result);

        return 1;
    }

    private function customerPhone(HotelRent $rent): ?string
    {
        $phone = $rent->customer_id ? Person::where('id', $rent->customer_id)->value('telephone') : null;
        if (!$phone && $rent->customer) {
            $phone = $rent->customer->telephone ?? null;
        }
        $digits = preg_replace('/\D/', '', (string) $phone);

        return strlen($digits) >= 9 ? $digits : null;
    }

    private function outputAt(HotelRent $rent): ?Carbon
    {
        try {
            return Carbon::parse($rent->output_date . ' ' . (substr((string) $rent->output_time, 0, 5) ?: '12:00'));
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** "PEREZ GOMEZ, JUAN CARLOS" → "Juan Carlos". */
    private function shortName(string $name): string
    {
        $name = trim($name);
        if (strpos($name, ',') !== false) {
            $name = trim(explode(',', $name, 2)[1]);
        }

        return mb_convert_case(mb_strtolower($name), MB_CASE_TITLE, 'UTF-8');
    }

    /** "MACHUCA FUERTE, JUAN" → "Juan Machuca Fuerte". */
    private function fullName(string $name): string
    {
        $name = trim($name);
        if (strpos($name, ',') !== false) {
            [$last, $first] = array_map('trim', explode(',', $name, 2));
            $name = trim($first . ' ' . $last);
        }

        return mb_convert_case(mb_strtolower($name), MB_CASE_TITLE, 'UTF-8');
    }

    private function fill(string $template, array $vars): string
    {
        return trim(strtr($template, array_map('strval', $vars)));
    }

    private function alreadySent(string $type, int $rentId): bool
    {
        return DB::connection('tenant')->table('hotel_whatsapp_logs')
            ->where('type', $type)->where('hotel_rent_id', $rentId)->exists();
    }

    private function log(string $type, ?int $rentId, ?int $roomId, ?string $phone, array $result): void
    {
        try {
            DB::connection('tenant')->table('hotel_whatsapp_logs')->insert([
                'type'          => substr($type, 0, 40),
                'hotel_rent_id' => $rentId,
                'hotel_room_id' => $roomId,
                'phone'         => $phone,
                'success'       => (bool) ($result['success'] ?? false),
                'message'       => mb_substr((string) ($result['message'] ?? ''), 0, 500),
                'created_at'    => now(),
                'updated_at'    => now(),
            ]);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    private function hasLogTable(): bool
    {
        return Schema::connection('tenant')->hasTable('hotel_whatsapp_logs');
    }
}
