<?php

    namespace Modules\Suscription\Http\Controllers;

    use App\Http\Controllers\SearchCustomerController;
    use Carbon\Carbon;
    use Illuminate\Http\Request;
    use Illuminate\Support\Facades\DB;
    use Modules\Suscription\Http\Requests\PaymentsSuscriptionRequest;
    use Modules\Suscription\Http\Resources\UserRelSuscriptionPlansCollection;
    use Modules\Suscription\Http\Resources\UserRelSuscriptionPlansResource;
    use Modules\Suscription\Models\Tenant\CatPeriod;
    use Modules\Suscription\Models\Tenant\SuscriptionPlan;
    use Modules\Suscription\Models\Tenant\UserRelSuscriptionPlan;

    class PaymentsSuscriptionController extends SuscriptionController
    {
        public function Columns()
        {
            return [
                'cat_period_id' => 'Periodos',
                'name' => 'Descripción',
                'description' => 'Nombre',
            ];

        }

        public function Record(Request $request)
        {

            return new UserRelSuscriptionPlansResource(UserRelSuscriptionPlan::findOrFail($request->person));
        }

        public function Records(Request $request)
        {
            // Las suscripciones del menú Suscripción comparten la tabla y no tienen hijo
            $records = UserRelSuscriptionPlan::where('children_customer_id', '>', 0);
            if ($request->has('column') && !empty($request->column)) {
                $records->where($request->column, 'like', "%{$request->value}%");
            }
            /** @var \Illuminate\Database\Query\Builder $records */
            // $records->orderBy('name');
            // ->where('type', $type)
            return new UserRelSuscriptionPlansCollection($records->paginate(config('tenant.items_per_page')));
        }

        public function Tables()
        {

            $customers = SearchCustomerController::getSuscriptionCustomers();
            $periods = CatPeriod::where('active', 1)->get();
            $startDate = Carbon::createFromFormat('Y-m-d', '2022-01-01')->format('Y-m-d');
            $plans = SuscriptionPlan::where('id', '!=', 0)->get();
            // Relaciones, productos y suscriptores de todos los planes en consultas por lote
            SuscriptionPlan::preloadCollectionData($plans);
            $plans = $plans
                ->transform(function ($row) {
                    return $row->getCollectionData();
                });

            return compact(
                'periods',
                'customers',
                'startDate',
                'plans'

            );

        }

        /**
         * Remove the specified resource from storage.
         *
         * @param int $id
         *
         * @return \Illuminate\Contracts\View\Factory|\Illuminate\Foundation\Application|\Illuminate\Http\Response|\Illuminate\View\View
         */
        public function destroy($id)
        {

            $record = UserRelSuscriptionPlan::findOrFail($id);
            $record->delete();

            return [
                'success' => true,
                'message' => 'Matrícula eliminada con éxito'
            ];

        }


        /**
         * Show the form for editing the specified resource.
         *
         * @param int $id
         *
         * @return \Illuminate\Contracts\View\Factory|\Illuminate\Foundation\Application|\Illuminate\Http\Response|\Illuminate\View\View
         */
        public function edit($id)
        {
            return view('suscription::edit');
        }

        /**
         * Display a listing of the resource.
         *
         * @return \Illuminate\Contracts\View\Factory|\Illuminate\Foundation\Application|\Illuminate\Http\Response|\Illuminate\View\View
         */
        public function index()
        {
            return view('suscription::payments.index');
        }

        /**
         * Show the specified resource.
         *
         * @param int $id
         *
         * @return \Illuminate\Contracts\View\Factory|\Illuminate\Foundation\Application|\Illuminate\Http\Response|\Illuminate\View\View
         */
        public function show($id)
        {
            return view('suscription::show');
        }

        public function searchCustomer(Request $request)
        {
            $customers = SearchCustomerController::getSuscriptionCustomers($request);

            return ['customers' => $customers];

        }

        /**
         * Update the specified resource in storage.
         *
         * @param PaymentsSuscriptionRequest $request
         * @param int                        $id
         *
         * @return \Illuminate\Contracts\View\Factory|\Illuminate\Foundation\Application|\Illuminate\Http\Response|\Illuminate\View\View
         */
        public function update(PaymentsSuscriptionRequest $request, $id)
        {
            //
        }

        /**
         * Store a newly created resource in storage.
         *
         * @param PaymentsSuscriptionRequest $request
         *
         * @return \Modules\Suscription\Http\Resources\UserRelSuscriptionPlansResource
         */
        public function store(PaymentsSuscriptionRequest $request)
        {
            $id = null;
            if ($request->has('id')) $id = (int)$request->id;

            try {
                $plan = $this->saveRecord($id, $request);
            } catch (\Exception $e) {
                // La transacción ya se deshizo; antes el usuario solo veía "Server Error"
                \Illuminate\Support\Facades\Log::error('Matrícula: no se pudo guardar', ['error' => $e->getMessage()]);
                if (str_contains($e->getMessage(), 'Tenant\\Cash')) {
                    // Los recibos se registran en la caja del usuario
                    $message = 'Para registrar la matrícula debe tener una caja abierta: sus recibos se registran en caja.';
                } elseif ($e instanceof \Illuminate\Database\QueryException || str_contains($e->getMessage(), 'SQLSTATE')) {
                    // El error de base también llega como texto desde el registro del recibo: no se muestra el SQL
                    $message = 'No se pudo guardar la matrícula. Revise los datos e intente de nuevo.';
                } else {
                    $message = $e->getMessage();
                }
                return response()->json(['success' => false, 'message' => $message], 422);
            }

            return new UserRelSuscriptionPlansResource($plan);

        }

        /**
         * Graba la matrícula y, si es nueva, sus recibos, todo en una transacción.
         */
        private function saveRecord(?int $id, PaymentsSuscriptionRequest $request): UserRelSuscriptionPlan
        {
            return DB::connection('tenant')->transaction(function () use ($id, $request) {
                $plan = UserRelSuscriptionPlan::firstOrNew(['id' => $id], []);
                // Los recibos se generan solo al crear la matrícula; al editarla
                // se volvían a generar y quedaban duplicados.
                $isNew = !$plan->exists;
                $plan->fill($request->all());
                $plan->push();

                if ($isNew) {
                    $salesNotes = UserRelSuscriptionPlan::setSaleNote($plan);

                    if ( !empty($salesNotes)) {
                        $plan->sale_notes = implode(',', $salesNotes);
                        $plan->push();
                    }
                }

                return $plan;
            });
        }


    }
