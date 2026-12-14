<?php

namespace App\Services\Crud;

use App\Models\Tenant\Company;
use App\Models\Tenant\Item;
use App\Models\Tenant\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Modules\Inventory\Models\Devolution;
use Modules\Inventory\Models\Warehouse;
use Modules\Item\Models\ItemLot;
use Modules\Item\Models\ItemLotsGroup;

/**
 * Devoluciones (salida de mercadería del almacén del establecimiento con un
 * motivo, p. ej. devolución al proveedor) por la API.
 *
 * Igual que DevolutionController@store del web: cabecera Devolution (prefijo
 * DV, estado 01) y una línea DevolutionItem por producto con el JSON "item"
 * que lee DevolutionItem::created (InventoryKardexServiceProvider): ese evento
 * registra el kardex, descuenta el stock del almacén del establecimiento
 * (respetando el control de stock), baja la cantidad de los lotes y deja
 * inactivas las series devueltas.
 *
 * El PDF no se genera aquí: el web lo vuelve a generar en cada descarga.
 */
class DevolutionCrudService
{
    public function create(array $data, User $user, int $establishment_id): Devolution
    {
        $warehouse = Warehouse::forEstablishment($establishment_id);
        if (!$warehouse) {
            throw ValidationException::withMessages(['establishment_id' => 'El establecimiento no tiene un almacén registrado.']);
        }

        $lines = [];
        foreach ($data['items'] as $index => $row) {
            $lines[] = $this->line($row, $index, (int) $warehouse->id);
        }

        return DB::connection('tenant')->transaction(function () use ($data, $user, $establishment_id, $lines) {
            $company = Company::active();

            $devolution = Devolution::create([
                'user_id' => $user->id,
                'external_id' => Str::uuid()->toString(),
                'soap_type_id' => $company->soap_type_id,
                'state_type_id' => '01',
                'prefix' => 'DV',
                'establishment_id' => $establishment_id,
                'date_of_issue' => $data['date_of_issue'],
                'time_of_issue' => $data['time_of_issue'] ?? date('H:i:s'),
                'devolution_reason_id' => $data['devolution_reason_id'],
                'observation' => $data['observation'],
            ]);

            foreach ($lines as $line) {
                $devolution->items()->create($line);
            }

            $devolution->filename = implode('-', [$devolution->prefix, $devolution->id, date('Ymd')]);
            $devolution->save();

            return $devolution;
        });
    }

    /**
     * Línea en el formato del web, con las series y lotes validados.
     */
    private function line(array $row, int $index, int $warehouse_id): array
    {
        $item = Item::query()->whereFilterWithOutRelations()->findOrFail($row['item_id']);
        $quantity = round((float) $row['quantity'], 4);
        $key = "items.{$index}";

        if ($item->is_set || $item->unit_type_id === 'ZZ' || $item->item_type_id !== '01') {
            throw ValidationException::withMessages(["{$key}.item_id" => "{$item->description}: solo se pueden devolver productos con inventario (no servicios ni packs)."]);
        }

        $series = [];
        if ($item->series_enabled) {
            $ids = array_values(array_unique(array_map('intval', $row['series_ids'] ?? [])));

            if (count($ids) != $quantity) {
                throw ValidationException::withMessages(["{$key}.series_ids" => "{$item->description} maneja series: indica {$quantity} serie(s) en series_ids."]);
            }

            $found = ItemLot::query()->whereIn('id', $ids)->where('item_id', $item->id)
                ->where('warehouse_id', $warehouse_id)->where('has_sale', false)->get();

            if ($found->count() !== count($ids)) {
                throw ValidationException::withMessages(["{$key}.series_ids" => 'Alguna serie no existe, no es del producto, no está en el almacén o ya no está disponible.']);
            }

            // Mismo formato que el selector web: las elegidas llegan con has_sale = true
            $series = $found->map(function ($lot) {
                return ['id' => $lot->id, 'series' => $lot->series, 'date' => $lot->date, 'has_sale' => true];
            })->values()->all();
        }

        $lots = null;
        if ($item->lots_enabled) {
            $requested = collect($row['lots'] ?? []);

            if ($requested->isEmpty() || abs($requested->sum('quantity') - $quantity) > 0.0001) {
                throw ValidationException::withMessages(["{$key}.lots" => "{$item->description} maneja lotes: reparte la cantidad ({$quantity}) entre sus lotes en lots."]);
            }

            $groups = ItemLotsGroup::query()->whereIn('id', $requested->pluck('id'))->where('item_id', $item->id)->get()->keyBy('id');

            $lots = $requested->map(function ($lot) use ($groups, $key, $item) {
                $group = $groups->get((int) $lot['id']);

                if (!$group) {
                    throw ValidationException::withMessages(["{$key}.lots" => "El lote {$lot['id']} no existe o no es de {$item->description}."]);
                }
                if ((float) $group->quantity + 0.0001 < (float) $lot['quantity']) {
                    throw ValidationException::withMessages(["{$key}.lots" => "El lote {$group->code} solo tiene {$group->quantity} unidades."]);
                }

                return [
                    'id' => $group->id,
                    'code' => $group->code,
                    'date_of_due' => $group->date_of_due,
                    'compromise_quantity' => round((float) $lot['quantity'], 4),
                ];
            })->values()->all();
        }

        return [
            'item_id' => $item->id,
            'item' => [
                'description' => trim($item->description),
                'internal_id' => $item->internal_id,
                'unit_type_id' => $item->unit_type_id,
                'lots' => $series,
                'lots_selected' => $series,
                'lots_group' => $lots,
                'lots_group_selected' => $lots,
                'IdLoteSelected' => $lots,
            ],
            'quantity' => $quantity,
        ];
    }

    public function present(Devolution $devolution, bool $detail = false): array
    {
        $warehouse = Warehouse::forEstablishment($devolution->establishment_id);

        $data = [
            'id' => (int) $devolution->id,
            'number' => $devolution->number_full,
            'external_id' => $devolution->external_id,
            'date_of_issue' => optional($devolution->date_of_issue)->format('Y-m-d'),
            'time_of_issue' => $devolution->time_of_issue,
            'state_type_id' => $devolution->state_type_id,
            'establishment' => $devolution->establishment ? ['id' => (int) $devolution->establishment->id, 'description' => $devolution->establishment->description] : null,
            'warehouse' => $warehouse ? ['id' => (int) $warehouse->id, 'description' => $warehouse->description] : null,
            'devolution_reason' => $devolution->devolution_reason ? ['id' => (int) $devolution->devolution_reason->id, 'description' => $devolution->devolution_reason->description] : null,
            'observation' => $devolution->observation,
            'user' => $devolution->user ? ['id' => (int) $devolution->user->id, 'name' => $devolution->user->name] : null,
            'total_quantity' => round((float) $devolution->items->sum('quantity'), 4),
            'created_at' => optional($devolution->created_at)->format('Y-m-d H:i:s'),
        ];

        $data['items'] = $devolution->items->map(function ($line) {
            $item = $line->item;
            $series = collect($item->lots ?? [])->map(function ($lot) {
                $lot = (object) $lot;

                return ['id' => (int) ($lot->id ?? 0), 'series' => $lot->series ?? null];
            })->values();
            $lots = collect(is_array($item->IdLoteSelected ?? null) ? $item->IdLoteSelected : [])->map(function ($lot) {
                $lot = (object) $lot;

                return ['id' => (int) ($lot->id ?? 0), 'code' => $lot->code ?? null, 'quantity' => isset($lot->compromise_quantity) ? (float) $lot->compromise_quantity : null];
            })->values();

            return [
                'id' => (int) $line->id,
                'item_id' => (int) $line->item_id,
                'description' => $item->description ?? null,
                'internal_id' => $item->internal_id ?? null,
                'unit_type_id' => $item->unit_type_id ?? null,
                'quantity' => round((float) $line->quantity, 4),
                'series' => $series,
                'lots' => $lots,
            ];
        })->values();

        if ($detail) {
            $data['kardex'] = $devolution->inventory_kardex()->orderBy('id')->get()->map(function ($kardex) {
                return [
                    'id' => (int) $kardex->id,
                    'item_id' => (int) $kardex->item_id,
                    'warehouse_id' => (int) $kardex->warehouse_id,
                    'quantity' => round((float) $kardex->quantity, 4),
                    'date_of_issue' => (string) $kardex->date_of_issue,
                ];
            })->values();
        }

        return $data;
    }
}
