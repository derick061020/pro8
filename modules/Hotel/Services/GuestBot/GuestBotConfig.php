<?php

namespace Modules\Hotel\Services\GuestBot;

use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Opciones del asistente de WhatsApp (Configuración → Hotel → Asistente de WhatsApp).
 * Se guardan en configurations.hotel_bot_settings (JSON). La API key de OpenAI va
 * cifrada y nunca vuelve al navegador.
 */
class GuestBotConfig
{
    public const DEFAULTS = [
        'enabled'          => false,
        'model'            => 'gpt-4o-mini',
        'bot_name'         => 'Asistente',
        // Datos del hotel que el asistente puede contar (dirección, cochera, wifi…)
        'info'             => "Ingreso (check-in): desde las 2:00 pm.\nSalida (check-out): hasta las 12:00 pm.\nTenemos wifi gratis en todas las habitaciones.\nAceptamos efectivo, Yape, Plin y tarjeta.",
        // Cómo pagar el adelanto de una reserva
        'payment_info'     => '',
        'reservations'     => true,
        'change_dates'     => true,
        'room_service'     => true,
        // Productos que se ofrecen a la habitación (vacío = todos los productos activos)
        'menu_item_ids'    => [],
        'guest_requests'   => true,
        'documents'        => true,
        'read_payments'    => true,
        'audio'            => true,
        // Avisos a recepción: {"0": todas, establishment_id: números}
        'notify_phones'    => [],
        // Horas que el asistente se calla en un chat cuando una persona escribe desde el teléfono
        'pause_hours'      => 12,
        // Números a los que nunca responde (uno por línea o separados con coma)
        'excluded_numbers' => '',
        // No responder a los contactos guardados en el teléfono del hotel
        'skip_contacts'    => true,
        // Token secreto del webhook (lo genera el sistema)
        'webhook_token'    => null,
        // Bandeja "Mensajes de WhatsApp" (Junior 31/12): guarda los mensajes de los
        // clientes aunque el asistente con IA esté apagado, para verlos y contestarlos.
        'inbox_enabled'        => false,
        'inbox_only_customers' => true,
    ];

    public static function hasColumn(): bool
    {
        try {
            return Schema::connection('tenant')->hasColumn('configurations', 'hotel_bot_settings');
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** Opciones guardadas (la API key cifrada viene en 'api_key_encrypted'). */
    public static function raw(): array
    {
        if (!self::hasColumn()) {
            return self::DEFAULTS;
        }
        $raw = DB::connection('tenant')->table('configurations')->value('hotel_bot_settings');
        $data = $raw ? json_decode($raw, true) : null;
        if (!is_array($data)) {
            $data = [];
        }

        return array_merge(self::DEFAULTS, $data);
    }

    public static function current(): array
    {
        $data = self::raw();
        unset($data['api_key_encrypted']);

        return $data;
    }

    public static function apiKey(): ?string
    {
        $encrypted = self::raw()['api_key_encrypted'] ?? null;
        if (!$encrypted) {
            return null;
        }
        try {
            return Crypt::decryptString($encrypted);
        } catch (\Throwable $e) {
            return null;
        }
    }

    public static function save(array $data): void
    {
        $current = self::raw();
        $merged = array_merge($current, array_intersect_key($data, self::DEFAULTS));
        if (array_key_exists('api_key', $data)) {
            $key = trim((string) $data['api_key']);
            if ($key === '__remove__') {
                unset($merged['api_key_encrypted']);
            } elseif ($key !== '') {
                $merged['api_key_encrypted'] = Crypt::encryptString($key);
            }
        }
        $merged['notify_phones'] = (object) (array) ($merged['notify_phones'] ?? []);
        DB::connection('tenant')->table('configurations')->update([
            'hotel_bot_settings' => json_encode($merged, JSON_UNESCAPED_UNICODE),
        ]);
    }

    public static function webhookToken(): string
    {
        $token = self::raw()['webhook_token'] ?? null;
        if (!$token) {
            $token = bin2hex(random_bytes(20));
            self::save(['webhook_token' => $token]);
        }

        return $token;
    }

    /** "999 111 222, 988777666" → ['51999111222', '51988777666'] (con código de país). */
    public static function phoneList($raw): array
    {
        $parts = preg_split('/[,;\/\n]+/', (string) $raw);
        $out = [];
        foreach ($parts as $p) {
            $digits = preg_replace('/\D/', '', $p);
            if (strlen($digits) === 9 && $digits[0] === '9') {
                $digits = '51' . $digits;
            }
            if (strlen($digits) >= 9) {
                $out[] = $digits;
            }
        }

        return array_values(array_unique($out));
    }

    /** Últimos 9 dígitos (para comparar números peruanos guardados con o sin 51). */
    public static function short(?string $phone): string
    {
        $digits = preg_replace('/\D/', '', (string) $phone);

        return strlen($digits) > 9 ? substr($digits, -9) : $digits;
    }
}
