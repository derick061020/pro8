<?php

namespace Modules\Inventory\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;
use Modules\Inventory\Models\ItemWarehouse;
use Carbon\Carbon;


class ReportKardexLotsGroupCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return mixed
     */
    public function toArray($request)
    {
        // stock de los productos del listado en una sola consulta (antes una por fila)
        $item_ids = $this->collection->pluck('item_id')->filter()->unique()->values()->all();
        $stock_by_warehouse = collect();
        $stock_all = collect();

        if($item_ids && $request->warehouse_id && $request->warehouse_id != 'all') {
            $stock_by_warehouse = ItemWarehouse::whereIn('item_id', $item_ids)
                ->where('warehouse_id', $request->warehouse_id)
                ->get()
                ->unique('item_id')
                ->keyBy('item_id');
        }
        if($item_ids && $request->warehouse_id && $request->warehouse_id == 'all') {
            $stock_all = ItemWarehouse::whereIn('item_id', $item_ids)
                ->selectRaw('item_id, sum(stock) as total')
                ->groupBy('item_id')
                ->pluck('total', 'item_id');
        }

        return $this->collection->transform(function($row, $key) use ($request, $stock_by_warehouse, $stock_all) {

            $quantity = $row->quantity;
            if($request->warehouse_id && $request->warehouse_id != 'all') {
                $transfers = $stock_by_warehouse->get($row->item_id) ?: ItemWarehouse::where('item_id', $row->item_id)
                    ->where('warehouse_id', $request->warehouse_id)
                    ->first();
                $quantity = $transfers->stock;
            }
            if($request->warehouse_id && $request->warehouse_id == 'all') {
                $transfers = $stock_all->get($row->item_id) ?: 0;
                $quantity = $transfers;
            }

            $diff = '';

            if($row->date_of_due)
            {
                $now = Carbon::now();
                $due =   Carbon::parse($row->date_of_due);
                $diff = $now->diffInDays($due, false);
            }

            return [
                'id' => $row->id,
                'code' => $row->code,
                'quantity' => $quantity,
                'date_of_due' => $row->date_of_due,
                'name_item' => $row->item->description,
                'und_item' => $row->item->unit_type_id,
                'code_item' => $row->item->internal_id,
                'diff_days' => $diff,
            ];
        });
    }




}
