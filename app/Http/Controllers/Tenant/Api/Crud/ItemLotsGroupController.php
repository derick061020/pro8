<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Http\Request;
use Modules\Item\Models\ItemLotsGroup;

/**
 * Lotes con fecha de vencimiento (tabla item_lots_group: código, cantidad
 * disponible y vencimiento por producto). Solo lectura.
 *
 *   GET /api/item-lots-groups?item_id=&available=&expired=&search=
 *   GET /api/item-lots-groups/{id}
 *
 * Estos lotes no guardan almacén: la cantidad es la del producto en el
 * sistema (por eso no hay filtro warehouse_id). available=1 → cantidad > 0;
 * expired=1 → vencidos hoy, expired=0 → vigentes o sin vencimiento.
 */
class ItemLotsGroupController extends InventoryCrudController
{
    public function index(Request $request)
    {
        $request->validate([
            'item_id' => ['nullable', 'integer'],
            'available' => ['nullable', 'boolean'],
            'expired' => ['nullable', 'boolean'],
            'search' => ['nullable', 'string', 'max:150'],
        ]);

        $query = ItemLotsGroup::query()->withItemForList()->orderByDesc('id');

        if ($request->filled('item_id')) {
            $query->where('item_id', (int) $request->input('item_id'));
        }
        if ($request->filled('available')) {
            $request->boolean('available') ? $query->where('quantity', '>', 0) : $query->where('quantity', '<=', 0);
        }
        if ($request->filled('expired')) {
            $today = date('Y-m-d');
            $request->boolean('expired')
                ? $query->whereNotNull('date_of_due')->where('date_of_due', '<', $today)
                : $query->where(function ($q) use ($today) {
                    $q->whereNull('date_of_due')->orWhere('date_of_due', '>=', $today);
                });
        }
        if ($request->filled('search')) {
            $query->where('code', 'like', '%' . $request->input('search') . '%');
        }

        return $this->paginated($query, $request, function (ItemLotsGroup $lot) {
            return $this->present($lot);
        });
    }

    public function show($id)
    {
        $lot = ItemLotsGroup::query()->withItemForList()->find($id);

        if (!$lot) {
            return $this->fail('Registro no encontrado.', 404);
        }

        return $this->ok($this->present($lot));
    }

    private function present(ItemLotsGroup $lot): array
    {
        return [
            'id' => (int) $lot->id,
            'code' => $lot->code,
            'quantity' => round((float) $lot->quantity, 4),
            'date_of_due' => $lot->date_of_due,
            'expired' => $lot->date_of_due ? $lot->date_of_due < date('Y-m-d') : false,
            'item' => $this->itemData($lot->item),
            'created_at' => optional($lot->created_at)->format('Y-m-d H:i:s'),
        ];
    }
}
