<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Person;
use App\Services\Crud\SubscriptionCrudService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Modules\FullSuscription\Models\Tenant\SuscriptionOrder;
use Modules\FullSuscription\Models\Tenant\SuscriptionOrderSchedule;
use Modules\FullSuscription\Models\Tenant\SuscriptionPlan;
use Modules\FullSuscription\Models\Tenant\UserRelSuscriptionPlan;

/**
 * Suscripciones (user_rel_suscription_plans): un cliente suscrito a un plan.
 *
 * Al crearla se copia el monto y los productos del plan y se genera la primera
 * orden de cobro (pendiente, vence en la fecha del primer cobro). Las órdenes
 * de los periodos siguientes las crea el proceso programado
 * suscription:create-orders.
 *
 * Como el web, cualquier usuario puede listar, ver, crear y cambiar el estado;
 * eliminar es solo para administradores (y solo sin órdenes pagadas).
 */
class SubscriptionController extends CrudController
{
    /** @var SubscriptionCrudService */
    protected $service;

    public function __construct(SubscriptionCrudService $service)
    {
        $this->service = $service;
        $this->adminOnly(['destroy']);
    }

    public function index(Request $request)
    {
        $request->validate([
            'customer_id' => ['nullable', 'integer'],
            'plan_id' => ['nullable', 'integer'],
            'status' => ['nullable', Rule::in(array_keys(SubscriptionCrudService::SUBSCRIPTION_STATUSES))],
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $query = UserRelSuscriptionPlan::query()
            ->with(['suscription_plan', 'cat_period'])
            ->orderBy('id', 'desc');

        if ($request->filled('customer_id')) {
            $query->where('parent_customer_id', (int) $request->input('customer_id'));
        }

        if ($request->filled('plan_id')) {
            $query->where('suscription_plan_id', (int) $request->input('plan_id'));
        }

        if ($status = $request->input('status')) {
            $query->whereIn('subscription_status', $status === SubscriptionCrudService::STATUS_CANCELLED ? ['cancelled', 'canceled'] : [$status]);
        }

        if ($search = trim((string) $request->input('search'))) {
            $query->whereIn('parent_customer_id', Person::query()->select('id')->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")->orWhere('number', 'like', "%{$search}%");
            }));
        }

        return $this->paginated($query, $request, fn ($row) => $this->present($row));
    }

    public function show($id)
    {
        $subscription = $this->find($id);

        $data = $this->present($subscription);
        $orders = SuscriptionOrder::where('suscription_id', $subscription->id)->get(['status']);
        $data['orders_summary'] = [
            'total' => $orders->count(),
            'pending' => $orders->whereIn('status', [SuscriptionOrder::STATUS_PENDING, SuscriptionOrder::STATUS_REJECTED, SuscriptionOrder::STATUS_EXPIRED])->count(),
            'paid' => $orders->where('status', SuscriptionOrder::STATUS_PAID)->count(),
        ];
        $data['next_order_date'] = optional(SuscriptionOrderSchedule::query()
            ->where('suscription_id', $subscription->id)
            ->where('status', SuscriptionOrderSchedule::STATUS_PENDING)
            ->orderBy('run_date')
            ->first())->run_date;
        $data['next_order_date'] = $data['next_order_date'] ? $data['next_order_date']->format('Y-m-d') : null;

        return $this->ok($data);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => ['required', 'integer', Rule::exists('tenant.persons', 'id')->where('type', 'customers')->where('enabled', true)],
            'plan_id' => ['required', 'integer', Rule::exists('tenant.suscription_plans', 'id')],
            'start_date' => ['nullable', 'date_format:Y-m-d'],
            'trial_start_date' => ['nullable', 'date_format:Y-m-d'],
            'trial_days' => ['nullable', 'integer', 'min:0', 'max:365'],
        ]);

        $plan = SuscriptionPlan::query()->with('items')->findOrFail($validated['plan_id']);
        $person = Person::findOrFail($validated['customer_id']);

        try {
            $subscription = $this->service->createSubscription($plan, $person, $validated, optional($request->user())->id);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->created($this->present($subscription), 'Suscripción registrada con éxito');
    }

    /**
     * Cambia el estado: authorized (activa), paused (pausada: sigue generando
     * órdenes) o cancelled (cancelada: deja de generarlas; es definitivo).
     */
    public function status(Request $request, $id)
    {
        $subscription = $this->find($id);

        $request->validate([
            'status' => ['required', Rule::in([SubscriptionCrudService::STATUS_AUTHORIZED, SubscriptionCrudService::STATUS_PAUSED, SubscriptionCrudService::STATUS_CANCELLED, 'canceled'])],
        ]);

        try {
            $subscription = $this->service->changeSubscriptionStatus($subscription, $request->input('status'));
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->present($subscription->fresh(['suscription_plan', 'cat_period'])), 'Estado de suscripción actualizado con éxito');
    }

    public function destroy($id)
    {
        $subscription = $this->find($id);

        try {
            $this->service->deleteSubscription($subscription);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok(['id' => (int) $id], 'Suscripción eliminada con éxito');
    }

    // ------------------------------------------------------------------ internos

    protected function find($id): UserRelSuscriptionPlan
    {
        return $this->findOr404(UserRelSuscriptionPlan::class, $id, ['suscription_plan', 'cat_period']);
    }

    protected function present(UserRelSuscriptionPlan $row): array
    {
        $customer = (array) ($row->parent_customer ?: $row->customer ?: []);
        $status = SubscriptionCrudService::statusOf($row);

        return [
            'id' => (int) $row->id,
            'status' => $status,
            'status_description' => SubscriptionCrudService::SUBSCRIPTION_STATUSES[$status] ?? null,
            'plan_id' => (int) $row->suscription_plan_id,
            'plan_name' => optional($row->suscription_plan)->name,
            'customer_id' => (int) $row->parent_customer_id,
            'customer' => [
                'id' => (int) $row->parent_customer_id,
                'name' => $customer['name'] ?? null,
                'number' => $customer['number'] ?? null,
                'identity_document_type_id' => $customer['identity_document_type_id'] ?? null,
                'email' => $customer['email'] ?? null,
            ],
            'cat_period_id' => (int) $row->cat_period_id,
            'period_name' => optional($row->cat_period)->name,
            'unlimited' => (bool) optional($row->suscription_plan)->unlimited,
            'quantity_period' => $row->quantity_period !== null ? (int) $row->quantity_period : null,
            'orders_created' => (int) $row->orders_created,
            'start_date' => optional($row->start_date)->format('Y-m-d'),
            'end_date' => $row->suscription_plan ? $row->calculateEndDate() : null,
            'trial_start_date' => optional($row->trial_start_date)->format('Y-m-d'),
            'trial_days' => $row->trial_days ? (int) $row->trial_days : null,
            'currency_type_id' => $row->currency_type_id ?: 'PEN',
            'total' => (float) $row->total,
            'created_at' => optional($row->created_at)->format('Y-m-d H:i:s'),
        ];
    }
}
