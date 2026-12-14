<?php

namespace Modules\Inventory\Http\Resources;

use App\Models\Tenant\Item;
use App\Models\Tenant\ItemWarehouse;
use Illuminate\Http\Resources\Json\ResourceCollection;

class InventoryCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return mixed
     */
    public function toArray($request)
    {
        $item_ids = $this->collection->pluck('item_id')->unique()->values()->all();

        $parent_ids = Item::whereIn('parent_item_id', $item_ids)
            ->distinct()
            ->pluck('parent_item_id')
            ->all();

        $variations_stock = empty($parent_ids) ? collect() : ItemWarehouse::query()
            ->join('items', 'items.id', '=', 'item_warehouse.item_id')
            ->whereIn('items.parent_item_id', $parent_ids)
            ->groupBy('items.parent_item_id', 'item_warehouse.warehouse_id')
            ->selectRaw('items.parent_item_id, item_warehouse.warehouse_id, SUM(item_warehouse.stock) as stock, COUNT(*) as total')
            ->get()
            ->keyBy(function ($row) {
                return "{$row->parent_item_id}-{$row->warehouse_id}";
            });

        return $this->collection->transform(function($row, $key) use ($parent_ids, $variations_stock) {
            $has_variations = in_array($row->item_id, $parent_ids);
            $variations = $variations_stock->get("{$row->item_id}-{$row->warehouse_id}");

            return [
                'id' => $row->id,
                'item_internal_id' => $row->item->internal_id,
                'item_description' => $row->item->description,
                'item_fulldescription' => ($row->item->internal_id) ? "{$row->item->internal_id} - {$row->item->description}" :$row->item->description,
                'warehouse_description' => $row->warehouse->description,
                'stock' => $row->stock,
                'has_variations' => $has_variations,
                'variations_stock' => $variations ? round((float) $variations->stock, 4) : 0,
                'variations_total' => $variations ? (int) $variations->total : 0,
                'created_at' => $row->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $row->updated_at->format('Y-m-d H:i:s'),
            ];
        });
    }
}
