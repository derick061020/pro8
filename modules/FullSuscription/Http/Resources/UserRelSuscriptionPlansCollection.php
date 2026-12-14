<?php

    namespace Modules\FullSuscription\Http\Resources;

    use Illuminate\Http\Request;
    use Illuminate\Http\Resources\Json\ResourceCollection;
    use Modules\FullSuscription\Models\Tenant\UserRelSuscriptionPlan;

    /**
     * @mixin ResourceCollection
     */
    class UserRelSuscriptionPlansCollection extends ResourceCollection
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
            // Notas de venta pendientes y suscriptores de todo el listado en consultas por lote
            UserRelSuscriptionPlan::preloadCollectionData($this->getCollectionModels(UserRelSuscriptionPlan::class));

            return $this->collection->transform(function ($row, $key) {

                /** @var UserRelSuscriptionPlan $row */
                return $row->getCollectionData();

            });
        }
    }
