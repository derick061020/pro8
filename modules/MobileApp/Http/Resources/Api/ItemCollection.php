<?php

namespace Modules\MobileApp\Http\Resources\Api;

use Illuminate\Http\Resources\Json\ResourceCollection;
use Modules\Inventory\Models\Warehouse;

class ItemCollection extends ResourceCollection
{
    
    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array
     */
    public function toArray($request)
    {
        // El almacen del usuario se consulta una sola vez para todo el listado
        $warehouse = Warehouse::select('id')->where('establishment_id', auth()->user()->establishment_id)->first();

        return $this->collection->transform(function($row, $key) use($warehouse) {
            return $row->getApiRowResource($warehouse);
        });

    }
    
}
