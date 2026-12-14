<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Http\Request;
use Modules\Item\Models\ItemLot;

/**
 * Series de productos (tabla item_lots: una fila por unidad con su número de
 * serie y almacén; en el web es "Series"). Solo lectura.
 *
 *   GET /api/item-lots?item_id=&warehouse_id=&available=&search=
 *   GET /api/item-lots/{id}
 *
 * available=1 solo disponibles (no vendidas), available=0 solo vendidas. Un
 * usuario que no es administrador solo ve las de su almacén. Los lotes con
 * fecha de vencimiento (item_lots_group) están en /api/item-lots-groups.
 */
class ItemLotController extends InventoryCrudController
{
    public function index(Request $request)
    {
        $request->validate([
            'item_id' => ['nullable', 'integer'],
            'available' => ['nullable', 'boolean'],
            'search' => ['nullable', 'string', 'max:150'],
        ]);

        $warehouse_id = $this->warehouseFilter($request);

        $query = $this->query()->orderByDesc('id');

        if ($warehouse_id) {
            $query->where('warehouse_id', $warehouse_id);
        }
        if ($request->filled('item_id')) {
            $query->where('item_id', (int) $request->input('item_id'));
        }
        if ($request->filled('available')) {
            $query->where('has_sale', !$request->boolean('available'));
        }
        if ($request->filled('search')) {
            $query->where('series', 'like', '%' . $request->input('search') . '%');
        }

        return $this->paginated($query, $request, function (ItemLot $lot) {
            return $this->present($lot);
        });
    }

    public function show(Request $request, $id)
    {
        $lot = $this->query()->find($id);

        if (!$lot) {
            return $this->fail('Registro no encontrado.', 404);
        }

        $this->assertWarehouseAccess($request, [$lot->warehouse_id]);

        return $this->ok($this->present($lot));
    }

    private function query()
    {
        return ItemLot::query()->withItemForList()->with('warehouse:id,description');
    }

    private function present(ItemLot $lot): array
    {
        return [
            'id' => (int) $lot->id,
            'series' => $lot->series,
            'date' => $lot->date,
            'state' => $lot->state,
            'available' => !$lot->has_sale,
            'item' => $this->itemData($lot->item),
            'warehouse' => $this->warehouseData($lot->warehouse),
            // Documento con el que ingresó la serie (compra, inventario...)
            'origin' => [
                'type' => $lot->item_loteable_type ? (\App\Services\Crud\KardexQueryService::ORIGIN_TYPES[$lot->item_loteable_type] ?? class_basename($lot->item_loteable_type)) : null,
                'id' => $lot->item_loteable_id ? (int) $lot->item_loteable_id : null,
            ],
            'created_at' => optional($lot->created_at)->format('Y-m-d H:i:s'),
        ];
    }
}
