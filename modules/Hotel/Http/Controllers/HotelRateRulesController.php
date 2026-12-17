<?php

namespace Modules\Hotel\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Tarifas automáticas (Configuración → Hotel): el precio por noche sube o baja
 * solo según la fecha, por días de la semana (p. ej. viernes y sábado) o por
 * temporada (rango de fechas). Se pueden limitar a una categoría o tarifa.
 *
 * Rent.vue las aplica noche por noche sobre la tarifa base de la habitación,
 * salvo que se escriba un precio personalizado.
 */
class HotelRateRulesController extends Controller
{
    /** Reglas activas para Rent.vue (lista vacía si la tabla no existe). */
    public static function activeRules(): array
    {
        try {
            if (!Schema::connection('tenant')->hasTable('hotel_rate_rules')) {
                return [];
            }

            return DB::connection('tenant')->table('hotel_rate_rules')
                ->where('active', true)
                ->orderByDesc('priority')->orderBy('id')
                ->get()
                ->map(function ($r) {
                    return self::present($r);
                })->all();
        } catch (\Throwable $e) {
            return [];
        }
    }

    public function index()
    {
        $hasTable = Schema::connection('tenant')->hasTable('hotel_rate_rules');

        return [
            'has_table'  => $hasTable,
            'is_admin'   => optional(auth()->user())->type === 'admin',
            'rules'      => $hasTable
                ? DB::connection('tenant')->table('hotel_rate_rules')->orderByDesc('priority')->orderBy('id')->get()->map(function ($r) {
                    return self::present($r);
                })
                : [],
            'categories' => DB::connection('tenant')->table('hotel_categories')->where('active', true)->orderBy('description')->get(['id', 'description']),
            'rates'      => DB::connection('tenant')->table('hotel_rates')->where('active', true)->orderBy('description')->get(['id', 'description']),
        ];
    }

    public function store(Request $request, $id = null)
    {
        if (optional(auth()->user())->type !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede cambiar las tarifas.'], 403);
        }

        $data = $request->validate([
            'name'              => 'required|string|max:100',
            'type'              => 'required|in:weekdays,season',
            'weekdays'          => 'nullable|array',
            'weekdays.*'        => 'integer|between:0,6',
            'date_from'         => 'nullable|date|required_if:type,season',
            'date_to'           => 'nullable|date|required_if:type,season',
            'mode'              => 'required|in:fixed,amount,percent',
            'value'             => 'required|numeric|between:-100000,100000',
            'hotel_category_id' => 'nullable|integer',
            'hotel_rate_id'     => 'nullable|integer',
            'priority'          => 'nullable|integer|min:0|max:100',
            'active'            => 'boolean',
        ], [
            'date_from.required_if' => 'Indique desde qué fecha aplica la temporada.',
            'date_to.required_if'   => 'Indique hasta qué fecha aplica la temporada.',
        ]);

        if ($data['type'] === 'season' && $data['date_to'] < $data['date_from']) {
            return response()->json(['message' => 'La fecha final debe ser igual o posterior a la inicial.', 'errors' => ['date_to' => ['La fecha final debe ser igual o posterior a la inicial.']]], 422);
        }
        if ($data['type'] === 'weekdays' && empty($data['weekdays'])) {
            return response()->json(['message' => 'Elija al menos un día de la semana.', 'errors' => ['weekdays' => ['Elija al menos un día de la semana.']]], 422);
        }
        if ($data['mode'] === 'fixed' && $data['value'] <= 0) {
            return response()->json(['message' => 'El precio fijo debe ser mayor a 0.', 'errors' => ['value' => ['El precio fijo debe ser mayor a 0.']]], 422);
        }
        if ($data['mode'] === 'percent' && $data['value'] <= -100) {
            return response()->json(['message' => 'El descuento no puede ser de 100% o más.', 'errors' => ['value' => ['El descuento no puede ser de 100% o más.']]], 422);
        }

        $row = [
            'name'              => $data['name'],
            'type'              => $data['type'],
            'weekdays'          => $data['type'] === 'weekdays' ? implode(',', array_unique(array_map('intval', $data['weekdays']))) : null,
            'date_from'         => $data['type'] === 'season' ? $data['date_from'] : null,
            'date_to'           => $data['type'] === 'season' ? $data['date_to'] : null,
            'mode'              => $data['mode'],
            'value'             => round((float) $data['value'], 2),
            'hotel_category_id' => $data['hotel_category_id'] ?? null,
            'hotel_rate_id'     => $data['hotel_rate_id'] ?? null,
            'priority'          => (int) ($data['priority'] ?? 0),
            'active'            => (bool) ($data['active'] ?? true),
            'updated_at'        => now(),
        ];

        $table = DB::connection('tenant')->table('hotel_rate_rules');
        if ($id) {
            $table->where('id', $id)->update($row);
        } else {
            $row['created_at'] = now();
            $id = $table->insertGetId($row);
        }

        return ['success' => true, 'message' => 'Tarifa guardada.', 'id' => $id];
    }

    public function destroy($id)
    {
        if (optional(auth()->user())->type !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede cambiar las tarifas.'], 403);
        }
        DB::connection('tenant')->table('hotel_rate_rules')->where('id', $id)->delete();

        return ['success' => true, 'message' => 'Tarifa eliminada.'];
    }

    private static function present($r): array
    {
        return [
            'id'                => (int) $r->id,
            'name'              => $r->name,
            'type'              => $r->type,
            'weekdays'          => $r->weekdays !== null && $r->weekdays !== '' ? array_map('intval', explode(',', $r->weekdays)) : [],
            'date_from'         => $r->date_from,
            'date_to'           => $r->date_to,
            'mode'              => $r->mode,
            'value'             => (float) $r->value,
            'hotel_category_id' => $r->hotel_category_id ? (int) $r->hotel_category_id : null,
            'hotel_rate_id'     => $r->hotel_rate_id ? (int) $r->hotel_rate_id : null,
            'priority'          => (int) $r->priority,
            'active'            => (bool) $r->active,
        ];
    }
}
