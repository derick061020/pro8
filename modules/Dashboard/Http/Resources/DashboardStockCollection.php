<?php

namespace Modules\Dashboard\Http\Resources;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;

class DashboardStockCollection extends ResourceCollection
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
                'warehouse' => $row->warehouse->description,
                'state' => ($row->stock <= 0) ? '01': (($row->stock > 0 && $row->stock <= 20) ? '02':'03'),
            ];
        });
    }
}