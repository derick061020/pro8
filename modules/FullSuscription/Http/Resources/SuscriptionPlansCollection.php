<?php

    namespace Modules\FullSuscription\Http\Resources;

    use Illuminate\Http\Request;
    use Illuminate\Http\Resources\Json\ResourceCollection;
    use Modules\FullSuscription\Models\Tenant\SuscriptionPlan;

    /**
     * @mixin ResourceCollection
     */
    class SuscriptionPlansCollection extends ResourceCollection
    {
        use \App\Traits\LoadsCollectionRelations;

        /**
         * Transform the resource collection into an array.
         *
         * @param Request $request
         *
         * @return mixed
         */
        public function toArray($request)
        {
            // Relaciones, productos y suscriptores de todos los planes en consultas por lote
            \Modules\FullSuscription\Models\Tenant\SuscriptionPlan::preloadCollectionData(
                $this->getCollectionModels(\Modules\FullSuscription\Models\Tenant\SuscriptionPlan::class)
            );

            return $this->collection->transform(function ($row, $key) {

                /** @var SuscriptionPlan $row */
                return $row->getCollectionData();

            });
        }
    }
