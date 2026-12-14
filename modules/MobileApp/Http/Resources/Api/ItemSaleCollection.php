<?php

namespace Modules\MobileApp\Http\Resources\Api;

use Illuminate\Http\Resources\Json\ResourceCollection;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\PriceLabel;
use Modules\Inventory\Models\Warehouse;


class ItemSaleCollection extends ResourceCollection
{
    
    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array
     */
    public function toArray($request)
    {
        
        // Inventario (app): `stock` se calcula para el almacen pedido; por defecto el del establecimiento del usuario
        $warehouse_id = $request->input('warehouse_id');
        $warehouse = $warehouse_id
            ? Warehouse::find($warehouse_id)
            : Warehouse::where('establishment_id', auth()->user()->establishment_id)->first();

        // Se consultan una sola vez para todo el listado, no por cada item
        $configuration = Configuration::first();
        $price_labels = PriceLabel::all();

        return $this->collection->transform(function($row, $key) use($warehouse, $configuration, $price_labels){
            return $row->getSaleApiRowResource($warehouse, $configuration, $price_labels);
        });

    }
    
}
