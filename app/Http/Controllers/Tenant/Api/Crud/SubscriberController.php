<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Controllers\Tenant\PersonController;
use App\Http\Requests\Tenant\PersonRequest;
use App\Models\Tenant\Person;
use App\Services\Crud\SubscriptionCrudService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Modules\FullSuscription\Models\Tenant\FullSuscriptionServerDatum;
use Modules\FullSuscription\Models\Tenant\FullSuscriptionUserDatum;
use Modules\FullSuscription\Models\Tenant\UserRelSuscriptionPlan;

/**
 * Suscriptores (módulo FullSuscription): son los clientes de la empresa
 * (persons type = customers, habilitados) con los datos extra del módulo
 * (usuario de Discord/GitLab, canales) y sus servidores. Un suscriptor puede
 * tener hijos (persons.parent_id), como el listado "hijos" del web.
 *
 * Como el web, cualquier usuario puede listarlos, crearlos y editarlos.
 * Crear y editar pasan por las mismas reglas que el formulario de clientes
 * (PersonRequest + PersonController::store); no se eliminan desde aquí.
 */
class SubscriberController extends CrudController
{
    /** @var SubscriptionCrudService */
    protected $service;

    protected const EXTRA_FIELDS = ['discord_user', 'slack_channel', 'discord_channel', 'gitlab_user'];

    protected const PERSON_FIELDS = [
        'identity_document_type_id', 'number', 'name', 'trade_name', 'email', 'telephone',
        'address', 'country_id', 'location_id', 'parent_id',
    ];

    public function __construct(SubscriptionCrudService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'parent_id' => ['nullable', 'integer'],
            'only_parents' => ['nullable', 'boolean'],
            'with_subscriptions' => ['nullable', 'boolean'],
        ]);

        $query = $this->baseQuery()->orderBy('id', 'desc');

        if ($search = trim((string) $request->input('search'))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")->orWhere('number', 'like', "%{$search}%");
            });
        }

        if ($request->filled('parent_id')) {
            $query->where('parent_id', (int) $request->input('parent_id'));
        } elseif ($request->boolean('only_parents')) {
            $query->where(fn ($q) => $q->where('parent_id', 0)->orWhereNull('parent_id'));
        }

        if ($request->boolean('with_subscriptions')) {
            $query->whereIn('id', UserRelSuscriptionPlan::query()->select('parent_customer_id'));
        }

        $limit = max(1, min((int) $request->input('limit', 15), self::MAX_LIMIT));
        $records = $request->filled('cursor')
            ? $query->cursorPaginate($limit, ['*'], 'cursor', $request->input('cursor'))
            : $query->cursorPaginate($limit);

        // Datos extra y cantidad de suscripciones de la página en dos consultas
        $people = collect($records->items());
        $ids = $people->pluck('id')->all();
        $extras = FullSuscriptionUserDatum::whereIn('person_id', $ids)->get()->keyBy('person_id');
        $counts = UserRelSuscriptionPlan::whereIn('parent_customer_id', $ids)
            ->selectRaw('parent_customer_id, count(*) as total')->groupBy('parent_customer_id')
            ->pluck('total', 'parent_customer_id');

        return response()->json([
            'success' => true,
            'data' => $people->map(fn ($person) => $this->present($person, $extras->get($person->id), (int) $counts->get($person->id, 0)))->values(),
            'pagination' => [
                'next_cursor' => optional($records->nextCursor())->encode(),
                'has_more' => $records->hasMorePages(),
            ],
        ]);
    }

    public function show($id)
    {
        $person = $this->find($id);

        $data = $this->present($person);
        $data['children'] = Person::query()->where('parent_id', $person->id)->whereType('customers')->orderBy('name')
            ->get(['id', 'name', 'number', 'identity_document_type_id'])
            ->map(fn ($child) => ['id' => (int) $child->id, 'name' => $child->name, 'number' => $child->number,
                'identity_document_type_id' => $child->identity_document_type_id])
            ->values();
        $data['servers'] = FullSuscriptionServerDatum::where('person_id', $person->id)->orderBy('id')->get()
            ->map(fn ($server) => $this->presentServer($server))->values();
        $data['subscriptions'] = UserRelSuscriptionPlan::query()->with('suscription_plan')
            ->where('parent_customer_id', $person->id)->orderBy('id', 'desc')->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'plan_id' => (int) $row->suscription_plan_id,
                'plan_name' => optional($row->suscription_plan)->name,
                'status' => SubscriptionCrudService::statusOf($row),
                'start_date' => optional($row->start_date)->format('Y-m-d'),
                'total' => (float) $row->total,
            ])->values();

        return $this->ok($data);
    }

    public function store(Request $request)
    {
        $this->validateExtras($request);

        $input = array_merge(['country_id' => 'PE', 'parent_id' => 0], $this->onlyPerson($request->all()));

        $person = DB::connection('tenant')->transaction(function () use ($input, $request) {
            $person = $this->savePerson(null, $input);
            $this->saveExtras($person, $request, false);

            return $person;
        });

        return $this->created($this->presentFull($person), 'Suscriptor registrado con éxito');
    }

    public function update(Request $request, $id)
    {
        $person = $this->find($id);
        $this->validateExtras($request, $person->id);

        // Edición parcial: se parte de los datos actuales y se conservan las
        // direcciones (PersonController::store borra las que no vienen)
        $current = [
            'identity_document_type_id' => $person->identity_document_type_id,
            'number' => $person->number,
            'name' => $person->name,
            'trade_name' => $person->trade_name,
            'email' => $person->email,
            'telephone' => $person->telephone,
            'address' => $person->address,
            'country_id' => $person->country_id ?: 'PE',
            'location_id' => array_values(array_filter([$person->department_id, $person->province_id, $person->district_id])),
            'parent_id' => (int) $person->parent_id,
        ];
        $input = array_merge($current, $this->onlyPerson($request->all()));
        $input['addresses'] = $person->addresses()->get()->toArray();

        $person = DB::connection('tenant')->transaction(function () use ($person, $input, $request) {
            $person = $this->savePerson($person->id, $input);
            $this->saveExtras($person, $request, true);

            return $person;
        });

        return $this->ok($this->presentFull($person), 'Suscriptor editado con éxito');
    }

    // ------------------------------------------------------------------ internos

    protected function baseQuery()
    {
        return Person::query()->whereType('customers')->whereIsEnabled();
    }

    protected function find($id): Person
    {
        $person = $this->baseQuery()->find($id);

        if (!$person) {
            $this->abortWith('Registro no encontrado.', 404);
        }

        return $person;
    }

    protected function onlyPerson(array $input): array
    {
        return array_intersect_key($input, array_flip(self::PERSON_FIELDS));
    }

    protected function validateExtras(Request $request, ?int $person_id = null): void
    {
        $request->validate([
            'parent_id' => ['nullable', 'integer', function ($attribute, $value, $fail) use ($person_id) {
                if (!$value) {
                    return;
                }
                if ($person_id && (int) $value === $person_id) {
                    $fail('Un suscriptor no puede ser su propio padre.');
                } elseif (!$this->baseQuery()->whereKey($value)->exists()) {
                    $fail('El suscriptor padre no existe.');
                }
            }],
            'location_id' => ['nullable', 'array', 'size:3'],
            'discord_user' => ['nullable', 'string', 'max:255'],
            'slack_channel' => ['nullable', 'string', 'max:255'],
            'discord_channel' => ['nullable', 'string', 'max:255'],
            'gitlab_user' => ['nullable', 'string', 'max:255'],
            'servers' => ['nullable', 'array', 'max:20'],
            'servers.*.id' => ['nullable', 'integer', Rule::exists('tenant.full_suscription_server_data', 'id')->where('person_id', $person_id ?: 0)],
            'servers.*.host' => ['nullable', 'string', 'max:255'],
            'servers.*.ip' => ['nullable', 'string', 'max:255'],
            'servers.*.user' => ['nullable', 'string', 'max:255'],
            'servers.*.password' => ['nullable', 'string', 'max:255'],
        ]);
    }

    /**
     * Crea o edita la persona por el mismo camino que el formulario de clientes:
     * PersonRequest (obligatorios y unicidad de número, nombre y correo) y
     * PersonController::store (dirección y ubigeo según el documento).
     */
    protected function savePerson(?int $id, array $input): Person
    {
        $input['id'] = $id;
        $input['type'] = 'customers';
        $input['parent_id'] = (int) ($input['parent_id'] ?? 0);

        $person_request = PersonRequest::create('/persons', 'POST', $input);
        $person_request->setContainer(app())->setRedirector(app('redirect'));
        $person_request->validateResolved();

        $result = (new PersonController())->store($person_request);

        if (empty($result['success'])) {
            $this->abortWith($result['message'] ?? 'No se pudo guardar el suscriptor.', 422);
        }

        return Person::findOrFail($result['id']);
    }

    protected function saveExtras(Person $person, Request $request, bool $partial): void
    {
        $extras = array_intersect_key($request->all(), array_flip(self::EXTRA_FIELDS));
        if (!$partial || $extras) {
            $this->service->saveSubscriberExtras($person->id, $extras, $partial);
        }

        if ($request->filled('servers')) {
            $this->service->saveSubscriberServers($person->id, $request->input('servers'));
        }
    }

    protected function presentFull(Person $person): array
    {
        $data = $this->present($person);
        $data['servers'] = FullSuscriptionServerDatum::where('person_id', $person->id)->orderBy('id')->get()
            ->map(fn ($server) => $this->presentServer($server))->values();

        return $data;
    }

    protected function present(Person $person, $extra = false, ?int $subscriptions = null): array
    {
        if ($extra === false) {
            $extra = FullSuscriptionUserDatum::where('person_id', $person->id)->first();
        }
        if ($subscriptions === null) {
            $subscriptions = UserRelSuscriptionPlan::where('parent_customer_id', $person->id)->count();
        }

        return [
            'id' => (int) $person->id,
            'identity_document_type_id' => $person->identity_document_type_id,
            'number' => $person->number,
            'name' => $person->name,
            'trade_name' => $person->trade_name,
            'email' => $person->email,
            'telephone' => $person->telephone,
            'address' => $person->address,
            'country_id' => $person->country_id,
            'location_id' => $person->district_id ? [$person->department_id, $person->province_id, $person->district_id] : null,
            'parent_id' => (int) $person->parent_id ?: null,
            'discord_user' => optional($extra)->discord_user,
            'slack_channel' => optional($extra)->slack_channel,
            'discord_channel' => optional($extra)->discord_channel,
            'gitlab_user' => optional($extra)->gitlab_user,
            'subscriptions_count' => $subscriptions,
        ];
    }

    /**
     * La contraseña del servidor no sale por la API: solo si tiene una.
     */
    protected function presentServer(FullSuscriptionServerDatum $server): array
    {
        return [
            'id' => (int) $server->id,
            'host' => $server->host,
            'ip' => $server->ip,
            'user' => $server->user,
            'has_password' => !empty($server->password),
        ];
    }
}
