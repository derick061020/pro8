<?php

namespace Modules\Document\Http\Resources;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;

/**
 * Class ItemLotCollection
 *
 * @package Modules\Document\Http\Resources
 * @mixin ResourceCollection
 */
class ItemLotCollection extends ResourceCollection
{
    use LoadsCollectionRelations;

    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Support\Collection
     */
    public function toArray($request) {
        // el lote de cada serie se carga una sola vez para el listado
        $this->loadCollectionRelations(['item_loteable']);

        return $this->collection->transform(function ($row, $key) {
            $lot_code = isset($row->item_loteable->lot_code) ? $row->item_loteable->lot_code : null;
            return [
                'id'           => $row->id,
                'series'       => $row->series,
                'date'         => $row->date,
                'item_id'      => $row->item_id,
                'warehouse_id' => $row->warehouse_id,
                'has_sale'     => (bool)$row->has_sale,
                'lot_code'     => ($row->item_loteable_type) ? $lot_code : null,
            ];
        });
    }
}
