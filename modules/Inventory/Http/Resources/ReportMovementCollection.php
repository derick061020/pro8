<?php

namespace Modules\Inventory\Http\Resources;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection; 


class ReportMovementCollection extends ResourceCollection
{
    use LoadsCollectionRelations;

    public function toArray($request)
    {
        // Relaciones que getRowResourceReport() lee por cada movimiento
        $this->loadCollectionRelations(['transaction', 'warehouse', 'item', 'inventory_kardex.inventory_kardexable']);

        return $this->collection->transform(function($row, $key) {
            return  $row->getRowResourceReport();
        });
    }
  
}
