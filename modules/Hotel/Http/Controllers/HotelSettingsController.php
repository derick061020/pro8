<?php

namespace Modules\Hotel\Http\Controllers;

use App\Models\Tenant\Establishment;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Configuración → Hotel: opciones generales del hotel (pedido de Junior, 2026-12-16).
 *
 *  - Hora de salida normal (la de madrugada sigue en HotelCheckinSettingsController).
 *  - Aviso de caja abierta hace más de N horas.
 *  - WhatsApp: comprobante al dar salida, recordatorio de reserva, aviso de hora de
 *    salida y aviso a limpieza.
 *
 * Se guarda en configurations.hotel_settings (JSON). Lo que falte toma DEFAULTS.
 */
class HotelSettingsController extends Controller
{
    public const DEFAULTS = [
        'checkout_time'           => '12:00',

        'cash_alert_enabled'      => true,
        'cash_alert_hours'        => 24,

        'wa_checkout_document'    => false,

        'wa_reservation_reminder' => false,
        'wa_reservation_hour'     => '18:00',
        'wa_reservation_message'  => 'Hola {cliente}, le recordamos su reserva en {empresa} para mañana {fecha} a partir de las {hora_ingreso} (habitación {habitacion}). ¡Lo esperamos!',

        'wa_checkout_reminder'    => false,
        'wa_checkout_minutes'     => 60,
        'wa_checkout_message'     => 'Hola {cliente}, le recordamos que su hora de salida de la habitación {habitacion} es hoy a las {hora_salida}. Si desea quedarse más tiempo, avísenos en recepción. Gracias por hospedarse en {empresa}.',

        'wa_cleaning'             => false,
        // {establishment_id: "999111222, 988777666"}
        'wa_cleaning_phones'      => [],
        // {establishment_id: "1203630...@g.us"} grupo de WhatsApp de limpieza
        'wa_cleaning_groups'      => [],
        // Horario del personal de limpieza: fuera de él no se envían avisos
        'wa_cleaning_hours'       => false,
        'wa_cleaning_from'        => '08:00',
        'wa_cleaning_to'          => '20:00',
        'wa_cleaning_message'     => '🧹 Habitación {habitacion} ({sucursal}) pasó a LIMPIEZA a las {hora}.',
        // Mensaje aparte "la limpieza la hará X" al asignar, si ya se avisó antes
        'wa_cleaning_assign'      => true,

        // Aviso al dueño cuando se ocupa una habitación (pedido de Junior, 17/12)
        'wa_occupied'             => false,
        // {"0": "dueño (todas)", establishment_id: "encargado de la sucursal"}
        'wa_occupied_phones'      => [],
        // Bienvenida al huésped al registrar el ingreso (check-in)
        'wa_welcome'              => false,
        'wifi_user'               => '',
        'wifi_password'           => '',
        // WiFi de cada sucursal {establishment_id: {user, password}}; lo vacío usa el general (Junior, 22/12)
        'wifi_by_establishment'   => [],
        // Cochera compartida: ids de las sucursales que la usan ([] = todas). Se guarda desde Cochera.
        'parking_shared_establishments' => [],
        'wa_welcome_message'      => "Bienvenido(a) a {empresa}, Sr(a). {cliente_completo} 🙌\n\n📶 *WiFi*\nUsuario: {wifi_usuario}\nClave: {wifi_clave}\n\n🕚 La salida de la habitación {habitacion} es el {fecha_salida} a las {hora_salida}.\n\nGracias por su preferencia.",
        // Agradecimiento al dar salida (con los puntos del cliente)
        'wa_goodbye'              => false,
        'wa_goodbye_message'      => "Gracias por su preferencia, {cliente} 🙏\n\nEn esta estadía ganó {puntos_ganados} puntos y ahora tiene *{puntos} puntos* acumulados. Puede canjearlos con descuento en su próxima estadía en {empresa}.\n\n¡Lo esperamos pronto!",
        // Botón "Guardar y emitir comprobante" en el registro de ingreso (Junior, 21/12: que se pueda apagar)
        'rent_emit_button'        => true,
        // Ingreso "momentáneo": horas fijas de estadía (0 = sin opción). Junior, 22/12
        'momentary_hours'         => 3,
        // Puntos solo por la estadía (check-in) con DNI y nunca en factura; las ventas no acumulan
        'points_only_checkin'     => true,
        // Avisos de Yape (app del celular → webhook con token). Junior, 24/12
        'yape_alerts'             => true,
        'yape_token'              => '',
        // IGV Ley 31556 manual (en %, p. ej. 15) desde una fecha; vacío = tabla automática por fecha
        'igv_31556_manual_rate'   => '',
        'igv_31556_manual_from'   => '',
        // Junior 27/12: la tasa NO cambia sola por fecha; él la cambia cuando SUNAT lo disponga
        'igv_31556_auto'          => false,
        'igv_31556_base_rate'     => 10.5,
        // Caja cerrada: bloquea la pantalla con opción "Abrir caja" (Junior 27/12)
        'cash_block'              => true,
        // Descripciones para elegir al emitir la boleta/factura de la habitación
        'invoice_descriptions'    => [
            'Servicio de hospedaje - Hab. {categoria} ({noches}: {fechas})',
            'Servicio de hospedaje - Habitación {categoria} ({noches}: {fechas}) - Huésped: {huesped} DNI: {dni}',
            'Servicio de hospedaje corporativo - Hab. {categoria} ({noches}: {fechas})',
            'Servicio de alojamiento por {noches} {fechas}',
        ],

        'wa_occupied_message'     => "🛎️ Habitación {habitacion} ({sucursal}) OCUPADA a las {hora}.\n👤 {cliente}\n🛏️ {duracion}, sale el {fecha_salida} a las {hora_salida}\n💰 Total S/ {total} · Pagado S/ {pagado} ({metodo}) · Falta S/ {falta}\n🧑‍💼 Registró: {usuario}",
    ];

    public static function current(): array
    {
        try {
            if (!Schema::connection('tenant')->hasColumn('configurations', 'hotel_settings')) {
                return self::DEFAULTS;
            }
            $raw = DB::connection('tenant')->table('configurations')->value('hotel_settings');
            $data = $raw ? json_decode($raw, true) : null;

            if (!is_array($data)) {
                return self::DEFAULTS;
            }
            // Antes el aviso de habitación ocupada tenía un solo texto: vale para todas
            if (isset($data['wa_occupied_phones']) && is_string($data['wa_occupied_phones'])) {
                $data['wa_occupied_phones'] = trim($data['wa_occupied_phones']) !== '' ? ['0' => $data['wa_occupied_phones']] : [];
            }

            $data = array_merge(self::DEFAULTS, array_intersect_key($data, self::DEFAULTS));
            $data['wifi_by_establishment'] = is_array($data['wifi_by_establishment']) ? $data['wifi_by_establishment'] : [];
            $data['parking_shared_establishments'] = array_values(array_unique(array_filter(array_map('intval', (array) $data['parking_shared_establishments']))));

            return $data;
        } catch (\Throwable $e) {
            return self::DEFAULTS;
        }
    }

    /** Hora de salida normal (HH:MM). */
    public static function checkoutTime(): string
    {
        $t = (string) (self::current()['checkout_time'] ?? '12:00');

        return preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $t) ? $t : '12:00';
    }

    /** Usuario y clave del WiFi de una sucursal; lo que la sucursal no tenga sale del WiFi general. */
    public static function wifiFor($establishmentId, ?array $settings = null): array
    {
        $settings = $settings ?: self::current();
        $own = ((array) ($settings['wifi_by_establishment'] ?? []))[(string) $establishmentId] ?? [];
        $own = (array) $own;
        $user = trim((string) ($own['user'] ?? ''));
        $password = trim((string) ($own['password'] ?? ''));

        return [
            'user'     => $user !== '' ? $user : (string) ($settings['wifi_user'] ?? ''),
            'password' => $password !== '' ? $password : (string) ($settings['wifi_password'] ?? ''),
        ];
    }

    /**
     * Cambia solo algunas claves de hotel_settings sin tocar las demás (p. ej. desde la
     * Cochera). Se decodifica como objetos para que los mapas {sucursal: ...} no se
     * vuelvan listas al guardar.
     */
    public static function saveKeys(array $values): bool
    {
        if (!Schema::connection('tenant')->hasColumn('configurations', 'hotel_settings')) {
            return false;
        }
        $raw = DB::connection('tenant')->table('configurations')->value('hotel_settings');
        $settings = $raw ? json_decode($raw) : null;
        if (!is_object($settings)) {
            $settings = new \stdClass();
        }
        foreach ($values as $key => $value) {
            $settings->{$key} = $value;
        }
        DB::connection('tenant')->table('configurations')->update([
            'hotel_settings' => json_encode($settings, JSON_UNESCAPED_UNICODE),
        ]);

        return true;
    }

    /** ¿Debe bloquearse la pantalla por caja cerrada? (CashGuard.vue en el header) */
    public function cashStatus()
    {
        $required = (bool) (self::current()['cash_block'] ?? true);
        // el personal de limpieza y el usuario "marcador" no cobran: nunca se les pide abrir caja (Junior 02/01)
        if (in_array(optional(auth()->user())->type, ['limpiador', 'marcador'], true)) {
            $required = false;
        }
        $open = \App\Models\Tenant\Cash::query()->where('user_id', auth()->id())->where('state', true)->exists();

        // el administrador puede entrar solo a revisar sin abrir caja (Junior 01/01: abría y cerraba con 0)
        return ['success' => true, 'required' => $required, 'open' => $open,
            'can_skip' => optional(auth()->user())->type === 'admin'];
    }

    public function record()
    {
        $settings = self::current();
        foreach (['wa_cleaning_phones', 'wa_cleaning_groups', 'wa_occupied_phones', 'wifi_by_establishment'] as $map) {
            $settings[$map] = (object) (array) ($settings[$map] ?? []);
        }

        return [
            // tramos automáticos de la Ley 31556 y sucursales acogidas (para la pantalla)
            'igv_31556'      => [
                'rates'          => config('tenant.igv_31556_rates', []),
                'today'          => \App\Services\Igv31556Rate::forDate(),
                'establishments' => Schema::connection('tenant')->hasColumn('establishments', 'has_igv_31556')
                    ? DB::connection('tenant')->table('establishments')->where('has_igv_31556', true)->pluck('description') : [],
            ],
            'settings'       => $settings,
            'defaults'       => self::DEFAULTS,
            'is_admin'       => optional(auth()->user())->type === 'admin',
            'establishments' => Establishment::query()->orderBy('id')->get(['id', 'description']),
            'has_column'     => Schema::connection('tenant')->hasColumn('configurations', 'hotel_settings'),
        ];
    }

    /** Grupos del WhatsApp conectado, para elegir el de limpieza. */
    public function whatsappGroups()
    {
        return app(\App\Http\Controllers\Tenant\WhatsappEvolutionController::class)->fetchGroups();
    }

    public function store(Request $request)
    {
        if (optional(auth()->user())->type !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede cambiar esta configuración.'], 403);
        }

        $time = ['required', 'regex:/^([01]\d|2[0-3]):[0-5]\d$/'];
        $data = $request->validate([
            'checkout_time'           => $time,
            'cash_alert_enabled'      => 'boolean',
            'cash_alert_hours'        => 'required|integer|min:1|max:720',
            'wa_checkout_document'    => 'boolean',
            'wa_reservation_reminder' => 'boolean',
            'wa_reservation_hour'     => $time,
            'wa_reservation_message'  => 'required|string|max:1000',
            'wa_checkout_reminder'    => 'boolean',
            'wa_checkout_minutes'     => 'required|integer|min:10|max:720',
            'wa_checkout_message'     => 'required|string|max:1000',
            'wa_cleaning'             => 'boolean',
            'wa_cleaning_phones'      => 'nullable|array',
            'wa_cleaning_phones.*'    => 'nullable|string|max:200',
            'wa_cleaning_message'     => 'required|string|max:1000',
            'wa_cleaning_hours'       => 'boolean',
            'wa_cleaning_from'        => $time,
            'wa_cleaning_to'          => $time,
            'wa_cleaning_groups'      => 'nullable|array',
            'wa_cleaning_groups.*'    => ['nullable', 'string', 'max:80', 'regex:/^[\d-]+@g\.us$/'],
            'wa_occupied'             => 'boolean',
            'wa_occupied_phones'      => 'nullable|array',
            'wa_occupied_phones.*'    => 'nullable|string|max:300',
            'wa_cleaning_assign'      => 'boolean',
            'wa_occupied_message'     => 'required|string|max:1000',
            'wa_welcome'              => 'boolean',
            'wifi_user'               => 'nullable|string|max:100',
            'wifi_password'           => 'nullable|string|max:100',
            'wifi_by_establishment'   => 'nullable|array',
            'wifi_by_establishment.*.user'     => 'nullable|string|max:100',
            'wifi_by_establishment.*.password' => 'nullable|string|max:100',
            'wa_welcome_message'      => 'nullable|string|max:1000',
            'wa_goodbye'              => 'boolean',
            'wa_goodbye_message'      => 'nullable|string|max:1000',
            'rent_emit_button'        => 'nullable|boolean',
            'momentary_hours'         => 'nullable|integer|min:0|max:24',
            'points_only_checkin'     => 'nullable|boolean',
            'yape_alerts'             => 'nullable|boolean',
            'igv_31556_manual_rate'   => 'nullable|numeric|min:0|max:18',
            'igv_31556_manual_from'   => 'nullable|date',
            'igv_31556_auto'          => 'nullable|boolean',
            'igv_31556_base_rate'     => 'nullable|numeric|min:0|max:18',
            'cash_block'              => 'nullable|boolean',
            'invoice_descriptions'    => 'nullable|array|max:15',
            'invoice_descriptions.*'  => 'nullable|string|max:250',
        ], [
            'regex' => 'Use el formato HH:MM (24 horas).',
        ]);

        if (!Schema::connection('tenant')->hasColumn('configurations', 'hotel_settings')) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos de esta empresa.'];
        }

        $phones = [];
        foreach ((array) ($data['wa_cleaning_phones'] ?? []) as $establishmentId => $list) {
            $list = trim((string) $list);
            if ($list !== '') {
                $phones[(string) $establishmentId] = $list;
            }
        }
        $data['wa_cleaning_phones'] = $phones;
        $data['wa_cleaning_groups'] = array_filter((array) ($data['wa_cleaning_groups'] ?? []));
        $occupied = [];
        foreach ((array) ($data['wa_occupied_phones'] ?? []) as $key => $list) {
            if (trim((string) $list) !== '') {
                $occupied[(string) $key] = trim((string) $list);
            }
        }
        $data['wa_occupied_phones'] = $occupied;

        // lo que no venga (pantalla vieja o texto vacío) conserva lo guardado o el valor por defecto
        $current = self::current();
        foreach (['wa_welcome', 'wifi_user', 'wifi_password', 'wa_welcome_message', 'wa_goodbye', 'wa_goodbye_message', 'invoice_descriptions', 'rent_emit_button', 'momentary_hours', 'points_only_checkin', 'yape_alerts'] as $key) {
            if (!array_key_exists($key, $data) || $data[$key] === null || $data[$key] === '') {
                if (!in_array($key, ['wifi_user', 'wifi_password'], true) || !array_key_exists($key, $data)) {
                    $data[$key] = $current[$key];
                }
            }
        }
        // WiFi por sucursal: si no viene (pantalla vieja) se conserva el guardado
        if (!array_key_exists('wifi_by_establishment', $data) || $data['wifi_by_establishment'] === null) {
            $data['wifi_by_establishment'] = $current['wifi_by_establishment'];
        }
        $wifi = [];
        foreach ((array) $data['wifi_by_establishment'] as $establishmentId => $row) {
            $row = (array) $row;
            $user = trim((string) ($row['user'] ?? ''));
            $password = trim((string) ($row['password'] ?? ''));
            if ((int) $establishmentId > 0 && ($user !== '' || $password !== '')) {
                $wifi[(string) (int) $establishmentId] = ['user' => $user, 'password' => $password];
            }
        }
        $data['wifi_by_establishment'] = $wifi;
        // Se configura desde la Cochera: aquí siempre se conserva lo guardado
        $data['parking_shared_establishments'] = $current['parking_shared_establishments'];
        foreach (['igv_31556_manual_rate', 'igv_31556_manual_from', 'igv_31556_auto', 'igv_31556_base_rate', 'cash_block'] as $key) {
            if (!array_key_exists($key, $data)) {
                $data[$key] = $current[$key]; // pantalla vieja: se conserva
            }
        }
        $data['igv_31556_auto'] = (bool) $data['igv_31556_auto'];
        $data['cash_block'] = (bool) $data['cash_block'];
        $data['igv_31556_base_rate'] = ($data['igv_31556_base_rate'] === '' || $data['igv_31556_base_rate'] === null)
            ? 10.5 : round((float) $data['igv_31556_base_rate'], 2);
        $data['igv_31556_manual_rate'] = isset($data['igv_31556_manual_rate']) && $data['igv_31556_manual_rate'] !== '' && $data['igv_31556_manual_rate'] !== null
            ? round((float) $data['igv_31556_manual_rate'], 2) : '';
        $data['igv_31556_manual_from'] = !empty($data['igv_31556_manual_from']) ? substr((string) $data['igv_31556_manual_from'], 0, 10) : '';
        // El token del webhook de Yape solo se cambia desde Avisos de Yape
        $data['yape_token'] = $current['yape_token'];
        $data['wifi_user'] = trim((string) ($data['wifi_user'] ?? ''));
        $data['wifi_password'] = trim((string) ($data['wifi_password'] ?? ''));
        $data['invoice_descriptions'] = array_values(array_filter(array_map(function ($t) {
            return trim((string) $t);
        }, (array) ($data['invoice_descriptions'] ?? []))));

        $data['momentary_hours'] = max(0, min(24, (int) $data['momentary_hours']));

        foreach (['cash_alert_enabled', 'wa_checkout_document', 'wa_reservation_reminder', 'wa_checkout_reminder', 'wa_cleaning', 'wa_cleaning_hours', 'wa_occupied', 'wa_cleaning_assign', 'wa_welcome', 'wa_goodbye', 'rent_emit_button', 'points_only_checkin', 'yape_alerts'] as $flag) {
            $data[$flag] = (bool) ($data[$flag] ?? false);
        }

        $settings = array_merge(self::DEFAULTS, $data);
        // Mapas {sucursal: números}: con solo la clave "0" (dueño) PHP los guardaba como
        // lista ["..."] y la pantalla no los reconocía al volver a abrir (Junior, 19/12).
        foreach (['wa_cleaning_phones', 'wa_cleaning_groups', 'wa_occupied_phones', 'wifi_by_establishment'] as $map) {
            $settings[$map] = (object) (array) ($settings[$map] ?? []);
        }
        DB::connection('tenant')->table('configurations')->update([
            'hotel_settings' => json_encode($settings, JSON_UNESCAPED_UNICODE),
        ]);

        return ['success' => true, 'message' => 'Configuración del hotel guardada.'];
    }
}
