<?php

namespace Modules\Sale\Http\Resources;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;

class PendingAccountCommissionCollection extends ResourceCollection
{
    use LoadsCollectionRelations;

    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array
     */
    public function toArray($request)
    {
        // Relaciones que cada fila lee al transformarse: se cargan una sola vez
        $this->loadCollectionRelations(['seller']);

        return $this->collection->transform(function($row, $key) {
            return [
                'id' => $row->id,
                'seller_name' => $row->seller->name,
                'commission_type' => ($row->commission_type == 'monto') ? 'Monto' : 'Porcentaje',
                'amount' => $row->amount,
            ];
        });
    }
}