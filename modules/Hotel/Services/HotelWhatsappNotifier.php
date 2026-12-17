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
            // Fuera del horario del personal no se avisa: la habitación queda en
            // limpieza y el aviso sale al asignar la limpieza cuando ya trabajan.
            if (!$this->withinCleaningHours()) {
                return;
            }
            // Al asignar limpiador justo después de la salida no se manda otro aviso
            if ($skipIfRecent && DB::connection('tenant')->table('hotel_whatsapp_logs')
                    ->where('type', 'cleaning')->where('hotel_room_id', $room->id)
                    ->where('created_at', '>=', now()->subHours(3))->exists()) {
                return;
            }
            $establishment = DB::connection('tenant')->table('establishments')->where('id', $room->establishment_id)->value('description');
            $text = $this->fill($this->settings['wa_cleaning_message'], [
                '{habitacion}' => $room->name,
                '{sucursal}'   => (string) $establishment,
                '{hora}'       => Carbon::now()->format('H:i'),
                '{limpiador}'  => (string) $cleaner,
            ]);

            $wa = app(WhatsappEvolutionController::class);
            foreach ($phones as $phone) {
                $result = $wa->sendTextMessage($phone, $text, 8);
                $this->log('cleaning', null, $room->id, $phone, $result);
            }
        } catch (\Throwable $e) {
            report($e);
        }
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

        return array_values(array_unique($phones));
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

    private function sendToCustomer(HotelRent $rent, string $type, string $template): int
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
        ]);

        $result = app(WhatsappEvolutionController::class)->sendTextMessage($phone, $text);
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
