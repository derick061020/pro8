<?php

    namespace Modules\Suscription\Http\Resources;

    use Illuminate\Http\Resources\Json\ResourceCollection;

    /**
     *
     * @mixin ResourceCollection
     */
    class SuscriptionPlansCollection extends ResourceCollection
    {
        use \App\Traits\LoadsCollectionRelations;

        /**
         * Transform the resource collection into an array.
         *
         * @param \Illuminate\Http\Request $request
         *
         * @return mixed
         */
        public function toArray($request)
        {
            // Relaciones, productos y suscriptores de todos los planes en consultas por lote
            \Modules\Suscription\Models\Tenant\SuscriptionPlan::preloadCollectionData(
                $this->getCollectionModels(\Modules\Suscription\Models\Tenant\SuscriptionPlan::class)
            );

            return $this->collection->transform(function ($row, $key) {

                /** @var \Modules\Suscription\Models\Tenant\SuscriptionPlan $row */
                return $row->getCollectionData();

            });
        }
    }
