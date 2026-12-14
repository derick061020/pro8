<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\SubscriptionPlanRequest;
use App\Services\Crud\SubscriptionCrudService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Modules\FullSuscription\Models\Tenant\CatPeriod;
use Modules\FullSuscription\Models\Tenant\SuscriptionPlan;
use Modules\FullSuscription\Models\Tenant\UserRelSuscriptionPlan;

/**
 * Planes de suscripción (módulo FullSuscription). Listar y ver: cualquier
 * usuario (el vendedor los necesita para suscribir clientes); crear, editar,
 * eliminar, activar y desactivar: solo administradores.
 *
 * Reglas compartidas con el web en SubscriptionCrudService: un plan con
 * suscripciones no se elimina (409), se desactiva.
 */
class SubscriptionPlanController extends CrudController
{
    /** @var SubscriptionCrudService */
    protected $service;

    public function __construct(SubscriptionCrudService $service)
    {
        $this->service = $service;
        $this->adminOnly(['store', 'update', 'destroy', 'activate', 'deactivate']);
    }

    /**
     * Periodos de cobro (cat_periods) que acepta cat_period_id.
     */
    public function periods()
    {
        $rows = CatPeriod::query()
            ->whereIn('id', SubscriptionCrudService::PERIOD_IDS)
            ->where('active', 1)
            ->orderBy('id')
            ->get()
            ->map(fn ($row) => ['id' => (int) $row->id, 'code' => $row->period, 'name' => $row->name])
            ->values();

        return $this->ok($rows);
    }

    public function index(Request $request)
    {
        $request->validate([
            'status' => ['nullable', 'boolean'],
            'cat_period_id' => ['nullable', 'integer'],
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $query = SuscriptionPlan::query()
            ->with(['cat_period', 'items'])
            ->select('suscription_plans.*')
            ->selectSub(
                UserRelSuscriptionPlan::query()->selectRaw('count(*)')->whereColumn('suscription_plan_id', 'suscription_plans.id'),
                'subscriptions_count'
            )
            ->orderBy('id', 'desc');

        if ($search = trim((string) $request->input('search'))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->boolean('status'));
        }

        if ($request->filled('cat_period_id')) {
            $query->where('cat_period_id', (int) $request->input('cat_period_id'));
        }

        return $this->paginated($query, $request, fn ($row) => $this->present($row));
    }

    public function show($id)
    {
        return $this->ok($this->present($this->find($id)));
    }

    public function store(Request $request)
    {
        $validated = app(SubscriptionPlanRequest::class)->validated();

        $plan = $this->save(new SuscriptionPlan(), array_merge(['status' => true, 'unlimited' => false], $validated));

        return $this->created($this->present($plan), 'Plan registrado con éxito');
    }

    public function update(Request $request, $id)
    {
        $plan = $this->find($id);

        // Edición parcial: lo que no se envía conserva su valor actual
        $current = [
            'name' => $plan->name,
            'description' => $plan->description,
            'cat_period_id' => (int) $plan->cat_period_id,
            'unlimited' => (bool) $plan->unlimited,
            'quantity_period' => $plan->quantity_period,
            'trial_days' => $plan->trial_days,
            'status' => (bool) $plan->status,
            'currency_type_id' => $plan->currency_type_id,
            'items' => $plan->items->map(fn ($row) => [
                'item_id' => (int) $row->item_id,
                'quantity' => (float) $row->quantity,
                'unit_price' => (float) $row->unit_price,
                'affectation_igv_type_id' => $row->affectation_igv_type_id,
                'apply_in_period' => $row->apply_in_period ?: 'all',
            ])->values()->all(),
        ];
        $fields = array_keys($current);
        $request->replace(array_merge($current, array_intersect_key($request->all(), array_flip($fields))));

        $validated = app(SubscriptionPlanRequest::class)->validated();

        $plan = $this->save($plan, $validated);

        return $this->ok($this->present($plan), 'Plan editado con éxito');
    }

    public function destroy($id)
    {
        $plan = $this->find($id);

        if ($message = $this->service->deletePlan($plan)) {
            return $this->fail($message, 409);
        }

        return $this->ok(['id' => (int) $id], 'Plan eliminado con éxito');
    }

    public function activate($id)
    {
        $plan = $this->service->setPlanStatus($this->find($id), true);

        return $this->ok($this->present($plan->fresh()), 'Plan activado');
    }

    public function deactivate($id)
    {
        $plan = $this->service->setPlanStatus($this->find($id), false);

        return $this->ok($this->present($plan->fresh()), 'Plan desactivado');
    }

    // ------------------------------------------------------------------ internos

    protected function save(SuscriptionPlan $plan, array $validated): SuscriptionPlan
    {
        [$items, $totals] = $this->service->buildPlanItems($validated['items']);
        $unlimited = (bool) ($validated['unlimited'] ?? false);

        $attributes = array_merge($totals, [
            'name' => $validated['name'],
            'description' => $validated['description'],
            'unlimited' => $unlimited,
            'quantity_period' => $unlimited ? null : (int) $validated['quantity_period'],
            'trial_days' => isset($validated['trial_days']) && (int) $validated['trial_days'] > 0 ? (int) $validated['trial_days'] : null,
            'status' => (bool) ($validated['status'] ?? true),
            'currency_type_id' => $validated['currency_type_id'] ?? 'PEN',
        ]);

        $period = CatPeriod::findOrFail((int) $validated['cat_period_id']);

        return $this->service->savePlan($plan, $attributes, $period, $items)->fresh(['cat_period', 'items']);
    }

    protected function find($id): SuscriptionPlan
    {
        return $this->findOr404(SuscriptionPlan::class, $id, ['cat_period', 'items']);
    }

    protected function present(SuscriptionPlan $plan): array
    {
        $subscriptions = $plan->subscriptions_count ?? UserRelSuscriptionPlan::where('suscription_plan_id', $plan->id)->count();

        return [
            'id' => (int) $plan->id,
            'name' => $plan->name,
            'description' => $plan->description,
            'status' => (bool) $plan->status,
            'cat_period_id' => (int) $plan->cat_period_id,
            'period' => $plan->cat_period ? ['id' => (int) $plan->cat_period->id, 'code' => $plan->cat_period->period, 'name' => $plan->cat_period->name] : null,
            'unlimited' => (bool) $plan->unlimited,
            'quantity_period' => $plan->unlimited ? null : ($plan->quantity_period !== null ? (int) $plan->quantity_period : null),
            'trial_days' => $plan->trial_days ? (int) $plan->trial_days : null,
            'currency_type_id' => $plan->currency_type_id ?: 'PEN',
            'total_taxed' => (float) $plan->total_taxed,
            'total_exonerated' => (float) $plan->total_exonerated,
            'total_unaffected' => (float) $plan->total_unaffected,
            'total_igv' => (float) $plan->total_igv,
            'total_value' => (float) $plan->total_value,
            'total' => (float) $plan->total,
            'items' => $plan->items->map(fn ($row) => [
                'id' => (int) $row->id,
                'item_id' => (int) $row->item_id,
                'description' => optional($row->item)->description,
                'internal_id' => optional($row->item)->internal_id,
                'quantity' => (float) $row->quantity,
                'unit_price' => (float) $row->unit_price,
                'unit_value' => (float) $row->unit_value,
                'affectation_igv_type_id' => $row->affectation_igv_type_id,
                'total_value' => (float) $row->total_value,
                'total_igv' => (float) $row->total_igv,
                'total' => (float) $row->total,
                'apply_in_period' => $row->apply_in_period ?: 'all',
            ])->values(),
            'subscriptions_count' => (int) $subscriptions,
            'can_delete' => (int) $subscriptions === 0,
            'checkout_url' => Route::has('tenant.suscription.plans.client')
                ? route('tenant.suscription.plans.client', ['plan_id' => $plan->id])
                : null,
        ];
    }
}
