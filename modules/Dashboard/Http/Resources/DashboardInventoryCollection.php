<?php

namespace Modules\Dashboard\Http\Resources;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;

class DashboardInventoryCollection extends ResourceCollection
{
    use LoadsCollectionRelations;

    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return mixed
     */
    public function toArray($request)
    {
        // producto y almacen de cada fila: se cargan una sola vez
        $this->loadCollectionRelations(['item' => function ($query) {
            $query->whereFilterWithOutRelations();
        }, 'warehouse']);

        return $this->collection->transform(function($row, $key) {
            return [
                'id' => $row->id,
                'product' => $row->item->description,
                'stock' => number_format($row->stock,2, ".", ""),
                'lot' =>$row->item->lot_code,
                'price' => number_format($row->item->sale_unit_price,2),
                'date' => $row->item->date_of_due->format('Y-m-d'),
                'warehouse' => $row->warehouse->description,
            ];
        });
    }
}