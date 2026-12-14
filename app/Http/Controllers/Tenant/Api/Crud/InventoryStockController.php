<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Item;
use Illuminate\Http\Request;
use Modules\Inventory\Models\ItemWarehouse;
use Modules\Inventory\Models\Warehouse;

/**
 * Stock por almacén (item_warehouse.stock, el mismo valor que descuentan las
 * ventas y que suma el kardex).
 *
 *   GET /api/inventory/stock?warehouse_id=&item_id=&search=&category_id=&brand_id=&stock=&limit=&cursor=
 *       Una fila por producto y almacén. stock: positive | zero | negative | below_min.
 *   GET /api/items/{id}/stock
 *       Stock del producto en cada almacén (los almacenes sin registro salen con 0).
 *
 * El administrador ve todos los almacenes; el resto de usuarios, solo el de su
 * establecimiento.
 */
class InventoryStockController extends InventoryCrudController
{
    private const ITEM_COLUMNS = [
        'id', 'internal_id', 'barcode', 'description', 'unit_type_id', 'category_id', 'brand_id',
        'stock_min', 'sale_unit_price', 'purchase_unit_price', 'currency_type_id', 'lots_enabled', 'series_enabled', 'active',
    ];

    public function index(Request $request)
    {
        $request->validate([
            'item_id' => ['nullable', 'integer'],
            'category_id' => ['nullable', 'integer'],
            'brand_id' => ['nullable', 'integer'],
            'search' => ['nullable', 'string', 'max:150'],
            'stock' => ['nullable', 'in:positive,zero,negative,below_min'],
        ]);

        $warehouse_id = $this->warehouseFilter($request);

        $query = ItemWarehouse::query()
            ->select('item_warehouse.*')
            ->join('items', 'items.id', '=', 'item_warehouse.item_id')
            ->with([
                'item' => function ($q) {
                    $q->whereFilterWithOutRelations()->select(self::ITEM_COLUMNS)->with(['category:id,name', 'brand:id,name']);
                },
                'warehouse:id,description,establishment_id',
            ])
            ->orderBy('item_warehouse.id');

        if ($warehouse_id) {
            $query->where('item_warehouse.warehouse_id', $warehouse_id);
        }
        if ($request->filled('item_id')) {
            $query->where('item_warehouse.item_id', (int) $request->input('item_id'));
        }
        if ($request->filled('category_id')) {
            $query->where('items.category_id', (int) $request->input('category_id'));
        }
        if ($request->filled('brand_id')) {
            $query->where('items.brand_id', (int) $request->input('brand_id'));
        }
        if ($request->filled('search')) {
            $search = '%' . $request->input('search') . '%';
            $query->where(function ($q) use ($search) {
                $q->where('items.description', 'like', $search)
                    ->orWhere('items.internal_id', 'like', $search)
                    ->orWhere('items.barcode', 'like', $search);
            });
        }

        switch ($request->input('stock')) {
            case 'positive':
                $query->where('item_warehouse.stock', '>', 0);
                break;
            case 'zero':
                $query->where('item_warehouse.stock', '=', 0);
                break;
            case 'negative':
                $query->where('item_warehouse.stock', '<', 0);
                break;
            case 'below_min':
                $query->whereColumn('item_warehouse.stock', '<', 'items.stock_min');
                break;
        }

        return $this->paginated($query, $request, function (ItemWarehouse $row) {
            return [
                'id' => (int) $row->id,
                'item' => $this->stockItemData($row->item),
                'warehouse' => $this->warehouseData($row->warehouse),
                'stock' => round((float) $row->stock, 4),
            ];
        });
    }

    /**
     * GET /api/items/{id}/stock
     */
    public function item(Request $request, $id)
    {
        $item = Item::query()->whereFilterWithOutRelations()->select(self::ITEM_COLUMNS)->with(['category:id,name', 'brand:id,name'])->find($id);

        if (!$item) {
            return $this->fail('Registro no encontrado.', 404);
        }

        $own = $this->isAdmin($request) ? null : (int) $this->ownWarehouse($request)->id;

        $stocks = ItemWarehouse::query()->where('item_id', $item->id)->pluck('stock', 'warehouse_id');

        $warehouses = Warehouse::query()
            ->with(['establishment' => function ($q) {
                $q->setEagerLoads([])->select('id', 'description');
            }])
            ->when($own, function ($q) use ($own) {
                $q->whereKey($own);
            })
            ->orderBy('id')
            ->get()
            ->map(function (Warehouse $warehouse) use ($stocks, $request) {
                return [
                    'warehouse_id' => (int) $warehouse->id,
                    'description' => $warehouse->description,
                    'establishment_id' => (int) $warehouse->establishment_id,
                    'establishment_description' => optional($warehouse->establishment)->description,
                    'is_current' => (int) $warehouse->establishment_id === (int) $request->user()->establishment_id,
                    'has_record' => $stocks->has($warehouse->id),
                    'stock' => round((float) ($stocks[$warehouse->id] ?? 0), 4),
                ];
            })
            ->values();

        return $this->ok([
            'item' => $this->stockItemData($item),
            'total_stock' => round((float) $warehouses->sum('stock'), 4),
            'warehouses' => $warehouses,
        ]);
    }

    private function stockItemData($item): ?array
    {
        if (!$item) {
            return null;
        }

        return array_merge($this->itemData($item), [
            'barcode' => $item->barcode,
            'category' => $item->category ? ['id' => (int) $item->category->id, 'name' => $item->category->name] : null,
            'brand' => $item->brand ? ['id' => (int) $item->brand->id, 'name' => $item->brand->name] : null,
            'stock_min' => round((float) $item->stock_min, 4),
            'sale_unit_price' => round((float) $item->sale_unit_price, 4),
            'currency_type_id' => $item->currency_type_id,
            'lots_enabled' => (bool) $item->lots_enabled,
            'series_enabled' => (bool) $item->series_enabled,
            'active' => (bool) $item->active,
        ]);
    }
}
