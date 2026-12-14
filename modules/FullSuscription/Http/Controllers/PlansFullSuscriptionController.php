<?php

    namespace Modules\FullSuscription\Http\Controllers;

use App\Models\Tenant\Catalogs\IdentityDocumentType;
use App\Models\Tenant\Company;
use App\Services\Crud\SubscriptionCrudService;
use App\Models\Tenant\Person;
use Exception;
use Illuminate\Database\Query\Builder;
    use Illuminate\Foundation\Application;
    use Illuminate\Http\Request;
    use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;
use Modules\ApiPeruDev\Data\ServiceData;
use Modules\FullSuscription\Http\Requests\PlanFullSuscriptionRequest;
    use Modules\FullSuscription\Http\Resources\SuscriptionPlansCollection;
    use Modules\FullSuscription\Http\Resources\SuscriptionPlansResource;
    use Modules\FullSuscription\Models\Tenant\CatPeriod;
use Modules\FullSuscription\Models\Tenant\SuscriptionOrder;
use Modules\FullSuscription\Models\Tenant\SuscriptionPlan;
use Modules\FullSuscription\Models\Tenant\UserRelSuscriptionPlan;
use Modules\Payment\Models\PaymentConfiguration;

    class PlansFullSuscriptionController extends FullSuscriptionController
    {
        public function Columns()
        {
            return [
                'cat_period_id' => 'Periodos',
                'name' => 'Nombre',
                'description' => 'Descripción',
            ];

        }

        public function Record(Request $request)
        {

            return new SuscriptionPlansResource(SuscriptionPlan::findOrFail($request->person));
        }

        public function Records(Request $request)
        {
            $records = SuscriptionPlan::query();

            // Búsqueda por nombre o descripción
            if ($request->filled('q')) {
                $q = $request->q;
                $records->where(function ($sub) use ($q) {
                    $sub->where('name', 'like', "%{$q}%")
                        ->orWhere('description', 'like', "%{$q}%");
                });
            }

            // Filtro por frecuencia (período)
            if ($request->filled('frequency') && $request->frequency !== 'all') {
                $records->where('cat_period_id', $request->frequency);
            }

            // Filtro por estado
            if ($request->filled('status') && $request->status !== 'all') {
                $records->where('status', (bool)($request->status));
            }

            // Filtro por período de prueba
            if ($request->filled('trial') && $request->trial !== 'all') {
                if ($request->trial === 'with') {
                    $records->whereNotNull('trial_days')->where('trial_days', '>', 0);
                } else {
                    $records->whereNull('trial_days')->orWhere('trial_days', '<=', 0);
                }
            }

            /** @var Builder $records */
            $records->orderBy('name');

            return new SuscriptionPlansCollection($records->paginate(config('tenant.items_per_page')));
        }

        public function Tables()
        {

            $periods = CatPeriod::where('active', 1)->get();
            $establishment_id = auth()->user()->establishment_id;

            return compact(
                'periods',
                'establishment_id'
            );

        }

        public function destroy($id)
        {

            $record = SuscriptionPlan::findOrFail($id);

            // Mismas reglas que la API: un plan con suscripciones no se borra
            if ($message = app(SubscriptionCrudService::class)->deletePlan($record)) {
                return [
                    'success' => false,
                    'message' => $message
                ];
            }

            return [
                'success' => true,
                'message' => 'Plan eliminado con éxito'
            ];

        }

        /**
         * Actualiza el estado `status` de un plan.
         */
        public function updateStatus(Request $request, $id)
        {
            $plan = SuscriptionPlan::findOrFail($id);
            if ($request->has('status')) {
                app(SubscriptionCrudService::class)->setPlanStatus($plan, (bool)$request->status);
            }

            return [
                'success' => true,
                'status' => (bool)$plan->status
            ];
        }

        /**
         * Show the form for editing the specified resource.
         *
         * @param int $id
         *
         * @return Factory|Application|Response|View
         */
        public function edit($id)
        {
            return view('full_suscription::edit');
        }

        /**
         * Display a listing of the resource.
         *
         * @return Factory|Application|Response|View
         */
        public function index()
        {
            return view('full_suscription::plans.index');
        }

        /**
         * Show the specified resource.
         *
         * @param int $id
         *
         * @return Factory|Application|Response|View
         */
        public function show($id)
        {
            return view('full_suscription::show');
        }


        /**
         * Store a newly created resource in storage.
         *
         * @param PlanFullSuscriptionRequest $request
         *
         * @return SuscriptionPlansResource
         */
        public function store(PlanFullSuscriptionRequest $request)
        {
            $id = null;
            $requestItems = $request->items;
            if ($request->has('id')) $id = (int)$request->id;
            $period = CatPeriod::where('period', 'Y')->first();
            if ($request->has('periods')) {
                if (CatPeriod::where('period', $request->periods)->first() != null) {
                    $period = CatPeriod::where('period', $request->periods)->first();
                }
            }
            $plan = SuscriptionPlan::firstOrNew(['id' => $id], $request->all());

            // Guardado compartido con la API (/api/subscriptions/plans)
            $plan = app(SubscriptionCrudService::class)->savePlan($plan, $request->all(), $period, $requestItems ?: []);

            return new SuscriptionPlansResource($plan);
        }

        public function plan_view_client(Request $request, string $plan_id)
        {
            $plan    = SuscriptionPlan::with('cat_period')->findOrFail($plan_id);
            $company = Company::select('name', 'trade_name', 'number', 'logo')->first();
            $public_key = PaymentConfiguration::GetPublicKey();

            if ($plan->status) {
                return view('full_suscription::plans.client', [
                    'plan_id'    => $plan_id,
                    'plan_data'  => $plan,
                    'public_key' => $public_key,
                    'company'    => [
                        'name' => $company->trade_name ?: $company->name,
                        'ruc'  => $company->number,
                        'logo' => $company->logo ? asset('storage/uploads/logos/' . $company->logo) : null,
                    ],
                ]);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'El plan no está activo',
                ], 400);
            }

        }


        /**
         * Suscripción desde la página pública del plan (sin sesión).
         *
         * El navegador informa el resultado del checkout en `status`, pero ese dato no es
         * confiable: la suscripción se crea pausada (pendiente de confirmación) con su primera
         * orden pendiente y sin comprobante. El administrador la confirma en el panel al marcar
         * la orden como pagada (Pagos pendientes), lo que emite el comprobante y la activa.
         *
         * TODO Fase 2: verificar el cargo con la pasarela (Izipay/Culqi/MercadoPago) en el
         * servidor antes de dar la orden por pagada.
         */
        public function createSuscription(Request $request)
        {

            try {
                DB::connection('tenant')->beginTransaction();

                $validated = $request->validate([
                    'plan_id' => 'required',
                    'status' => 'nullable', // estado que informa el checkout del navegador: solo referencial
                    'customer' => 'required|array',
                    'customer.identity_document_type_id' => 'required',
                    'customer.number' => 'required|string',
                    'customer.email' => 'nullable|email',
                    'customer.phone' => 'nullable|string',
                ]);

                $date_of_issue = now()->toDateTimeString();
                $plan = SuscriptionPlan::findOrFail($validated['plan_id']);

                if (!$plan->status) {
                    throw new Exception('El plan no está activo');
                }

                $person = $this->createPerson($validated['customer']);

                // un reintento del mismo cliente reutiliza la solicitud aún sin confirmar
                $suscription = UserRelSuscriptionPlan::where('suscription_plan_id', $plan->id)
                    ->where('parent_customer_id', $person->id)
                    ->where('subscription_status', UserRelSuscriptionPlan::STATUS_PAUSED)
                    ->where('orders_created', '<=', 1)
                    ->whereDoesntHave('suscription_orders', function ($query) {
                        $query->where('status', SuscriptionOrder::STATUS_PAID);
                    })
                    ->first();

                if (!$suscription) {
                    $suscription = UserRelSuscriptionPlan::create($this->createSuscriptionData($plan, $person, [
                        'date_of_issue' => $date_of_issue,
                    ]));
                }

                $order = SuscriptionOrder::where('suscription_id', $suscription->id)
                    ->where('type', SuscriptionOrder::TYPE_SUSCRIPTION_ORDER)
                    ->first();

                if (!$order) {
                    $order = SuscriptionOrder::create([
                        'amount' => $suscription->totalsForPeriod(1)['total'],
                        'date_of_payment' => null,
                        'suscription_id' => $suscription->id,
                        'person_number' => $validated['customer']['number'],
                        'status' => SuscriptionOrder::STATUS_PENDING,
                        'type' => SuscriptionOrder::TYPE_SUSCRIPTION_ORDER,
                        'date_of_due' => $suscription->getCurrentDateOfDue(),
                        'date_of_issue' => $date_of_issue,
                    ]);

                    $suscription->orders_created = 1;
                    $suscription->save();
                }

                DB::connection('tenant')->commit();

                return [
                    'success' => true,
                    'message' => 'Recibimos tu solicitud; confirmaremos tu pago y activaremos tu suscripción.',
                    'data' => [
                        'order' => [
                            'number' => $order->number,
                            'external_id' => $order->external_id,
                            'status' => $order->status,
                        ],
                    ]
                ];
            } catch (\Throwable $th) {
                DB::connection('tenant')->rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'Error al crear la suscripción: ' . $th->getMessage(),
                ], 500);
            }
        }

        /**
         * Datos de la suscripción pública: copia los ítems y los totales del plan (calculados
         * por afectación de IGV), igual que la API y el formulario del panel.
         */
        private function createSuscriptionData(SuscriptionPlan $plan, Person $person, $array) : array
        {
            $plan->loadMissing('items');

            $data = [
                'quantity_period' => $plan->unlimited ? null : $plan->quantity_period,
                'start_date' => $array['date_of_issue'],
                'created_at' => $array['date_of_issue'],
                'suscription_plan_id' => $plan->id,
                'parent_customer_id' => $person->id,
                'customer_id' => $person->id,
                'user_id' => $person->id,
                'parent_customer' => $person->toArray(),
                'customer' => $person->toArray(),
                'children_customer_id' => 0,
                'children_customer' => [],
                'set_mp' => false,
                'items' => $plan->items->map(fn ($item) => $item->toArray())->values()->all(),
                'cat_period_id' => $plan->cat_period_id,
                'currency_type_id' => $plan->currency_type_id ?: 'PEN',
                // pendiente de confirmación: no se activa por lo que informe el navegador
                'subscription_status' => UserRelSuscriptionPlan::STATUS_PAUSED,
            ];

            foreach ([
                'total_prepayment', 'total_charge', 'total_discount', 'total_exportation', 'total_free', 'total_taxed',
                'total_unaffected', 'total_exonerated', 'total_igv', 'total_igv_free', 'total_base_isc', 'total_isc',
                'total_base_other_taxes', 'total_other_taxes', 'total_taxes', 'total_value', 'total',
            ] as $field) {
                $data[$field] = $plan->{$field} ?? 0;
            }

            return $data;
        }


        private function createPerson(array $data): Person
    {

        $person = Person::where('number', $data['number'])
                        ->where('identity_document_type_id', $data['identity_document_type_id'])
                        ->first();
        if (!$person) {
            $type = strtolower(IdentityDocumentType::find($data['identity_document_type_id'])->description);
            $service = new ServiceData;
            $person_data = $service->service($type, $data['number']);

            if (!$person_data['success']) {
                throw new Exception('No existe el cliente ingresado', 1);
            }

            $_data = [
                'identity_document_type_id' => $data['identity_document_type_id'],
                'number' => $data['number'],
                'name' => $person_data['data']['name'],
                'email' => $data['email'] ?? null,
                'telephone' => $data['phone'] ?? null,
                'country_id' => 'PE',
                'nationality_id' => 'PE',
                'type' => 'customers',
            ];

            $person = new Person;
            $person->fill($_data);
            $person->save();

        }

        return $person;
    }

    }
