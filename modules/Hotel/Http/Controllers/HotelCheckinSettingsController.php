<?php

namespace Modules\Hotel\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Configuración → Hotel: ingreso de madrugada.
 *
 * Quien entra entre "desde" y "hasta" sale ese mismo día a la hora de salida
 * indicada (1 noche). Lo usa Rent.vue al calcular la fecha de salida.
 */
class HotelCheckinSettingsController extends Controller
{
    public const DEFAULTS = [
        'enabled'  => true,
        'from'     => '00:00',
        'to'       => '04:59',
        'checkout' => '11:00',
    ];

    public static function current(): array
    {
        try {
            if (!Schema::connection('tenant')->hasColumn('configurations', 'hotel_dawn_checkin')) {
                return self::DEFAULTS;
            }
            $raw = DB::connection('tenant')->table('configurations')->value('hotel_dawn_checkin');
            $data = $raw ? json_decode($raw, true) : null;

            return is_array($data) ? array_merge(self::DEFAULTS, array_intersect_key($data, self::DEFAULTS)) : self::DEFAULTS;
        } catch (\Throwable $e) {
            return self::DEFAULTS;
        }
    }

    public function record()
    {
        return [
            'settings' => self::current(),
            'defaults' => self::DEFAULTS,
            'is_admin' => optional(auth()->user())->type === 'admin',
        ];
    }

    public function store(Request $request)
    {
        if (optional(auth()->user())->type !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede cambiar esta configuración.'], 403);
        }

        $time = ['required', 'regex:/^([01]\d|2[0-3]):[0-5]\d$/'];
        $data = $request->validate([
            'enabled'  => 'boolean',
            'from'     => $time,
            'to'       => $time,
            'checkout' => $time,
        ], [
            'regex' => 'Use el formato HH:MM (24 horas).',
        ]);

        if ($data['from'] > $data['to']) {
            return ['success' => false, 'message' => 'La hora "desde" debe ser anterior a la hora "hasta".'];
        }

        if (!Schema::connection('tenant')->hasColumn('configurations', 'hotel_dawn_checkin')) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos de esta empresa.'];
        }

        DB::connection('tenant')->table('configurations')->update([
            'hotel_dawn_checkin' => json_encode([
                'enabled'  => (bool) ($data['enabled'] ?? false),
                'from'     => $data['from'],
                'to'       => $data['to'],
                'checkout' => $data['checkout'],
            ]),
        ]);

        return ['success' => true, 'message' => 'Horario de ingreso de madrugada guardado.'];
    }
}
