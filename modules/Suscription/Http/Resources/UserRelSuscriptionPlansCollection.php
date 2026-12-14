<?php

    namespace Modules\Suscription\Http\Resources;

    use Illuminate\Http\Resources\Json\ResourceCollection;
    use Modules\Suscription\Models\Tenant\SuscriptionPlan;
    use Modules\Suscription\Models\Tenant\UserRelSuscriptionPlan;

    /**
     *
     * @mixin ResourceCollection
     */
    class UserRelSuscriptionPlansCollection extends ResourceCollection
    {
        use \App\Traits\LoadsCollectionRelations;

        /**
         * Los planes de todas las inscripciones del listado se consultan y transforman
         * una sola vez (varias inscripciones suelen compartir el mismo plan).
         *
         * @return void
         */
        private function preloadPlans()
        {
            $records = $this->getCollectionModels(UserRelSuscriptionPlan::class);

            if ($records->isEmpty()) return;

            $plans = SuscriptionPlan::whereIn('id', $records->pluck('suscription_plan_id')->filter()->unique()->values()->all())
                ->get()
                ->keyBy('id');

            SuscriptionPlan::preloadCollectionData($plans);

            $plans_data = [];

            foreach ($records as $record) {
                $plan = $plans->get($record->suscription_plan_id);

                if (!$plan) continue;

                if (!array_key_exists($plan->id, $plans_data)) {
                    $plans_data[$plan->id] = $plan->getCollectionData();
                }

                $record->preloaded_plan_data = $plans_data[$plan->id];
            }
        }

        /**
         * Transform the resource collection into an array.
         *
         * @param \Illuminate\Http\Request $request
         *
         * @return mixed
         */
        public function toArray($request)
        {
            $this->preloadPlans();

            return $this->collection->transform(function ($row, $key) {

                /** @var \Modules\Suscription\Models\Tenant\UserRelSuscriptionPlan $row */
                return $row->getCollectionData();

            });
        }
    }
