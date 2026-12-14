<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Item;
use App\Services\Crud\KardexQueryService;
use Illuminate\Http\Request;
use Modules\Inventory\Models\Warehouse;

/**
 * GET /api/inventory/kardex?item_id=&warehouse_id=&date_start=&date_end=&limit=&cursor=
 *
 * Kardex de un producto (mismas filas y reglas de saldo que el reporte web de
 * kardex). Sin warehouse_id el administrador ve todos los almacenes con un
 * saldo conjunto; el resto de usuarios, solo el de su establecimiento.
 *
 * Respuesta: {success, data[], meta{item, warehouse, opening_balance,
 * page_opening_balance, page_closing_balance}, pagination}. opening_balance es
 * el saldo antes de date_start; cada fila trae su saldo acumulado, consistente
 * entre páginas (ver KardexQueryService).
 */
class InventoryKardexController extends InventoryCrudController
{
    /** @var KardexQueryService */
    private $service;

    public function __construct(KardexQueryService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $request->validate([
            'item_id' => ['required', 'integer', 'exists:tenant.items,id'],
            'date_start' => ['nullable', 'date_format:Y-m-d'],
            'date_end' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_start'],
        ]);

        $warehouse_id = $this->warehouseFilter($request);
        $item_id = (int) $request->input('item_id');
        $date_start = $request->input('date_start');
        $date_end = $request->input('date_end');

        $state = $this->service->openingState($item_id, $warehouse_id, $date_start);
        $opening_balance = round($state['balance'], 4);

        $limit = $this->limit($request);
        $query = $this->service->filtered($item_id, $warehouse_id, $date_start, $date_end)->orderBy('id');
        $records = $request->input('cursor')
            ? $query->cursorPaginate($limit, ['*'], 'cursor', $request->input('cursor'))
            : $query->cursorPaginate($limit);
        $items = collect($records->items());

        // Saldo hasta la fila anterior a la página (filas del rango con id menor)
        if ($request->input('cursor')) {
            $first_id = $items->isNotEmpty() ? (int) $items->first()->id : PHP_INT_MAX;
            $this->service->walk($this->service->filtered($item_id, $warehouse_id, $date_start, $date_end), $warehouse_id, $state, $first_id);
        }
        $page_opening_balance = round($state['balance'], 4);

        $rows = $items->map(function ($row) use ($warehouse_id, &$state) {
            return $this->service->row($row, $warehouse_id, $state);
        })->values();

        $item = Item::query()->whereFilterWithOutRelations()->select('id', 'internal_id', 'description', 'unit_type_id')->find($item_id);

        return response()->json([
            'success' => true,
            'data' => $rows,
            'meta' => [
                'item' => $this->itemData($item),
                'warehouse' => $warehouse_id ? $this->warehouseData(Warehouse::find($warehouse_id)) : null,
                'date_start' => $date_start,
                'date_end' => $date_end,
                'opening_balance' => $opening_balance,
                'page_opening_balance' => $page_opening_balance,
                'page_closing_balance' => round($state['balance'], 4),
            ],
            'pagination' => [
                'next_cursor' => optional($records->nextCursor())->encode(),
                'has_more' => $records->hasMorePages(),
            ],
        ]);
    }
}
