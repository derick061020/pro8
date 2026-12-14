<?php

namespace App\Http\Resources\Tenant;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ItemWarehouseCollection extends ResourceCollection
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
      $this->loadCollectionRelations(['warehouse', 'item' => function ($query) {
              $query->whereFilterWithOutRelations();
          }]);

      return $this->collection->transform(function($row, $key) {
          return [
              'id' => $row->id,
              'item_id' => $row->item->id,
              'stock' => $row->stock,
              'warehouse' => $row->warehouse->description,
              //'items' => $row->item
          ];
      });
    }
}
