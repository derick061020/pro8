<?php

namespace Modules\Purchase\Http\Resources;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Modules\Purchase\Models\PurchaseOrder;

class PurchaseQuotationCollection extends ResourceCollection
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
        // Relacion y conteo que cada fila lee al transformarse: se cargan una sola vez
        $models = $this->loadCollectionRelations(['state_type']);

        if ($models->isNotEmpty()) {
            $models->loadCount([
                'purchase_orders as active_purchase_orders_count' => function ($query) {
                    $query->whereNotIn('state_type_id', PurchaseOrder::VOIDED_REJECTED_IDS);
                },
            ]);
        }

        return $this->collection->transform(function ($row, $key) {

            return [
                'id' => $row->id,
                'has_purchase_orders' => $row->hasActivePurchaseOrders(),
                'soap_type_id' => $row->soap_type_id,
                'external_id' => $row->external_id,
                'date_of_issue' => $row->date_of_issue->format('d-m-Y'),
                'identifier' => $row->identifier,
                'state_type_id' => $row->state_type_id,
                'state_type_description' => $row->state_type->description,
                'created_at' => $row->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $row->updated_at->format('Y-m-d H:i:s'),
            ];
        });
    }

}
