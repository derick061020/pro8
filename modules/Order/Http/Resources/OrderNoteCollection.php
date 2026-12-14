<?php

namespace Modules\Order\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;
use Modules\Order\Models\OrderNote;
use App\Traits\LoadsCollectionRelations;

class OrderNoteCollection extends ResourceCollection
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
        // Lo que cada pedido consultaba por separado se trae una sola vez para el listado
        OrderNote::preloadCollectionData($this->getCollectionModels(OrderNote::class));

        return $this->collection->transform(function($row, $key) {
            /** @var OrderNote $row */
            return $row->getCollectionData();
            /* Movido al modelo */

        });
    }

}
