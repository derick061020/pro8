<?php

    namespace App\Http\Resources\Tenant;

    use App\Models\Tenant\Configuration;
    use Illuminate\Http\Resources\Json\ResourceCollection;
    use Illuminate\Support\Collection;

    /**
     * Class PurchaseItemCollection
     *
     * @package App\Http\Resources\Tenant
     */
    class PurchaseItemCollection extends ResourceCollection {
        use \App\Traits\LoadsCollectionRelations;

        /**
         * Transform the resource collection into an array.
         *
         * @param \Illuminate\Http\Request $request
         *
         * @return Collection
         */
        public function toArray($request) {
            $configuration = Configuration::first();

            // La compra de cada fila (y su cliente) se carga una sola vez
            $this->loadCollectionRelations(['purchase.customer']);
            return $this->collection->transform(function ($row, $key) use ($configuration) {

                /** @var \App\Models\Tenant\PurchaseItem $row */
                return $row->getCollectionData($configuration);

            });
        }

    }
