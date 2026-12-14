<?php

namespace App\Services\Crud;

use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Modules\FullSuscription\Models\Tenant\CatPeriod;
use Modules\FullSuscription\Models\Tenant\FullSuscriptionServerDatum;
use Modules\FullSuscription\Models\Tenant\FullSuscriptionUserDatum;
use Modules\FullSuscription\Models\Tenant\SuscriptionOrder;
use Modules\FullSuscription\Models\Tenant\SuscriptionOrderSchedule;
use Modules\FullSuscription\Models\Tenant\SuscriptionPlan;
use Modules\FullSuscription\Models\Tenant\UserRelSuscriptionPlan;

/**
 * Reglas del módulo de suscripciones (FullSuscription), compartidas por el
 * panel web (Modules\FullSuscription\Http\Controllers\*) y la API CRUD
 * (Tenant\Api\Crud\Subscription*Controller).
 *
 * Modelo de datos:
 *  - plan (suscription_plans + item_rel_suscription_plans): productos, monto
 *    y periodicidad (cat_periods 1..8);
 *  - suscripción (user_rel_suscription_plans): cliente + plan, con copia del
 *    monto y los productos del plan al momento de suscribirse;
 *  - orden de cobro (suscription_orders, type = suscription_order): una por
 *    periodo. La primera se crea al suscribir; las siguientes las crea
 *    suscription:create-orders según suscription_order_schedules;
 *  - al pagar una orden se emite el comprobante (boleta o factura según el
 *    documento del cliente) con SuscriptionDocumentService: el cobro es en
 *    efectivo (01) a la caja abierta del usuario que marca el pago.
 *
 * Los métodos que validan una regla de negocio lanzan \Exception con el
 * mensaje para el usuario (la API lo responde como 409).
 */
class SubscriptionCrudService
{
    /** Periodos que entiende UserRelSuscriptionPlan::orderCreationDate() */
    public const PERIOD_IDS = [1, 2, 3, 4, 5, 6, 7, 8];

    /**
     * Valores reales de user_rel_suscription_plans.subscription_status (enum
     * de la migración). La constante STATUS_CANCELED del modelo dice
     * "canceled", que el enum no admite: se usa "cancelled" como el web.
     */
    public const STATUS_AUTHORIZED = 'authorized';
    public const STATUS_PAUSED = 'paused';
    public const STATUS_CANCELLED = 'cancelled';
    public const STATUS_FINISHED = 'finished';

    public const SUBSCRIPTION_STATUSES = [
        self::STATUS_AUTHORIZED => 'Activa',
        self::STATUS_PAUSED => 'Pausada',
        self::STATUS_CANCELLED => 'Cancelada',
        self::STATUS_FINISHED => 'Finalizada',
    ];

    /** Afectaciones de IGV que admite un producto del plan */
    public const AFFECTATIONS = ['10', '20', '30'];

    public const IGV = 0.18;

    // ------------------------------------------------------------------ planes

    /**
     * Arma las líneas del plan y sus totales desde lo mínimo: item_id,
     * quantity, unit_price (precio de venta, con IGV si es gravado),
     * affectation_igv_type_id y apply_in_period.
     *
     * @return array [array $items, array $totals]
     */
    public function buildPlanItems(array $lines): array
    {
        $items = [];
        $totals = [
            'total_taxed' => 0, 'total_exonerated' => 0, 'total_unaffected' => 0,
            'total_igv' => 0, 'total_taxes' => 0, 'total_value' => 0, 'total' => 0,
        ];

        $products = Item::query()->whereIn('id', array_column($lines, 'item_id'))->get()->keyBy('id');

        foreach ($lines as $line) {
            $product = $products->get((int) $line['item_id']);
            $affectation = (string) ($line['affectation_igv_type_id'] ?? $product->sale_affectation_igv_type_id ?? '10');
            if (!in_array($affectation, self::AFFECTATIONS, true)) {
                $affectation = '10';
            }

            $quantity = (float) $line['quantity'];
            $unit_price = round((float) $line['unit_price'], 6);
            $taxed = $affectation === '10';

            $unit_value = $taxed ? round($unit_price / (1 + self::IGV), 6) : $unit_price;
            $total = round($unit_price * $quantity, 2);
            $total_value = $taxed ? round($total / (1 + self::IGV), 2) : $total;
            $total_igv = round($total - $total_value, 2);

            $items[] = [
                'item_id' => $product->id,
                'item' => [
                    'id' => $product->id,
                    'description' => $product->description,
                    'internal_id' => $product->internal_id,
                    'item_type_id' => $product->item_type_id,
                    'unit_type_id' => $product->unit_type_id,
                    'presentation' => null,
                    'has_igv' => $taxed,
                    'is_set' => (bool) $product->is_set,
                    'lots_enabled' => false,
                    'series_enabled' => false,
                    'unit_price' => $unit_price,
                ],
                'quantity' => $quantity,
                'unit_value' => $unit_value,
                'affectation_igv_type_id' => $affectation,
                'total_base_igv' => $total_value,
                'percentage_igv' => self::IGV * 100,
                'total_igv' => $total_igv,
                'total_taxes' => $total_igv,
                'price_type_id' => '01',
                'unit_price' => $unit_price,
                'total_value' => $total_value,
                'total_charge' => 0,
                'total_discount' => 0,
                'total' => $total,
                'apply_in_period' => $line['apply_in_period'] ?? 'all',
            ];

            $key = ['10' => 'total_taxed', '20' => 'total_exonerated', '30' => 'total_unaffected'][$affectation];
            $totals[$key] += $total_value;
            $totals['total_igv'] += $total_igv;
            $totals['total_value'] += $total_value;
            $totals['total'] += $total;
        }

        $totals['total_taxes'] = $totals['total_igv'];
        $totals = array_map(fn ($value) => round($value, 2), $totals);

        return [$items, $totals];
    }

    /**
     * Guarda el plan y reemplaza sus productos. Lo usan el web (con los
     * productos ya calculados por el formulario) y la API (buildPlanItems).
     */
    public function savePlan(SuscriptionPlan $plan, array $attributes, CatPeriod $period, array $items): SuscriptionPlan
    {
        return DB::connection('tenant')->transaction(function () use ($plan, $attributes, $period, $items) {
            $plan->fill($attributes);
            $plan->setName((string) ($attributes['name'] ?? $plan->name))
                ->setDescription($attributes['description'] ?? $plan->description)
                ->setCatPeriod($period)
                ->push();

            foreach ($plan->items()->get() as $item) {
                $item->delete();
            }
            foreach ($items as $item) {
                $plan->items()->create($item);
            }

            return $plan->unsetRelation('items');
        });
    }

    /**
     * Mensaje si el plan no se puede eliminar, o null si se puede: las
     * suscripciones guardan el id del plan y el listado del web lo lee de cada
     * una (sin plan, el listado de suscripciones falla).
     */
    public function planDeleteBlocker(SuscriptionPlan $plan): ?string
    {
        $count = UserRelSuscriptionPlan::where('suscription_plan_id', $plan->id)->count();

        if ($count > 0) {
            return $count === 1
                ? 'El plan tiene 1 suscripción y no se puede eliminar. Desactívalo en su lugar.'
                : "El plan tiene {$count} suscripciones y no se puede eliminar. Desactívalo en su lugar.";
        }

        return null;
    }

    /**
     * Elimina el plan y sus productos. Devuelve el mensaje si una regla lo
     * impide (sin borrar nada) o null si se eliminó.
     */
    public function deletePlan(SuscriptionPlan $plan): ?string
    {
        if ($message = $this->planDeleteBlocker($plan)) {
            return $message;
        }

        DB::connection('tenant')->transaction(function () use ($plan) {
            $plan->items()->delete();
            $plan->delete();
        });

        return null;
    }

    public function setPlanStatus(SuscriptionPlan $plan, bool $status): SuscriptionPlan
    {
        $plan->status = $status;
        $plan->save();

        return $plan;
    }

    // ------------------------------------------------------------------ suscriptores

    /**
     * Datos extra del suscriptor (full_suscription_user_data). Con $partial
     * solo cambia las claves enviadas; sin él (formulario del web) las que no
     * vienen quedan en null, como hacía el web.
     */
    public function saveSubscriberExtras(int $person_id, array $data, bool $partial = false): FullSuscriptionUserDatum
    {
        $keys = ['discord_user', 'slack_channel', 'discord_channel', 'gitlab_user'];

        $extra = FullSuscriptionUserDatum::where('person_id', $person_id)->first() ?: new FullSuscriptionUserDatum();
        $extra->setPersonId($person_id);

        foreach ($keys as $key) {
            if ($partial && !array_key_exists($key, $data)) {
                continue;
            }
            $extra->{$key} = $data[$key] ?? null;
        }

        $extra->push();

        return $extra;
    }

    /**
     * Servidores del suscriptor (full_suscription_server_data): con id edita
     * el del mismo suscriptor; sin id crea uno nuevo.
     */
    public function saveSubscriberServers(int $person_id, array $servers, bool $scoped = true): void
    {
        foreach ($servers as $server) {
            $record = null;

            if (!empty($server['id'])) {
                $query = FullSuscriptionServerDatum::query()->where('id', $server['id']);
                if ($scoped) {
                    $query->where('person_id', $person_id);
                }
                $record = $query->first();
            }

            $record = $record ?: new FullSuscriptionServerDatum();
            $record->setPersonId($person_id)
                ->setHost($server['host'] ?? null)
                ->setIp($server['ip'] ?? null)
                ->setUser($server['user'] ?? null);

            // Sin contraseña en la edición se conserva la guardada
            if (array_key_exists('password', $server) || !$record->exists) {
                $record->setPassword($server['password'] ?? null);
            }

            $record->push();
        }
    }

    // ------------------------------------------------------------------ suscripciones

    /**
     * Suscribe al cliente al plan y crea su primera orden de cobro pendiente
     * (vence en la fecha del primer cobro), como el formulario del web.
     *
     * $input: start_date, trial_start_date, trial_days.
     */
    public function createSubscription(SuscriptionPlan $plan, Person $person, array $input, ?int $user_id = null): UserRelSuscriptionPlan
    {
        if (!$plan->status) {
            throw new \Exception('El plan está inactivo: actívalo antes de suscribir clientes.');
        }

        $plan->loadMissing('items');
        if ($plan->items->isEmpty()) {
            throw new \Exception('El plan no tiene productos.');
        }

        // Con prueba gratis el primer cobro es inicio de la prueba + días de prueba
        $trial_days = array_key_exists('trial_days', $input) && $input['trial_days'] !== null
            ? (int) $input['trial_days']
            : (int) $plan->trial_days;
        $trial_start = null;
        $start_date = Carbon::parse($input['start_date'] ?? Carbon::today())->startOfDay();

        if ($trial_days > 0) {
            $trial_start = Carbon::parse($input['trial_start_date'] ?? Carbon::today())->startOfDay();
            $start_date = $trial_start->copy()->addDays($trial_days);
        }

        $customer = $person->toArray();

        $attributes = [
            'user_id' => $user_id,
            'suscription_plan_id' => $plan->id,
            'cat_period_id' => $plan->cat_period_id,
            'quantity_period' => $plan->unlimited ? null : $plan->quantity_period,
            'items' => $plan->items->map(fn ($item) => $item->toArray())->values()->all(),
            'start_date' => $start_date->format('Y-m-d'),
            'trial_start_date' => $trial_start ? $trial_start->format('Y-m-d') : null,
            'trial_days' => $trial_days > 0 ? $trial_days : null,
            'customer_id' => $person->id,
            'customer' => $customer,
            'parent_customer_id' => $person->id,
            'parent_customer' => $customer,
            'children_customer_id' => 0,
            'children_customer' => [],
            'currency_type_id' => $plan->currency_type_id ?: 'PEN',
            'exchange_rate_sale' => $plan->exchange_rate_sale,
            'subscription_status' => self::STATUS_AUTHORIZED,
        ];

        foreach ([
            'total_prepayment', 'total_charge', 'total_discount', 'total_exportation', 'total_free', 'total_taxed',
            'total_unaffected', 'total_exonerated', 'total_igv', 'total_igv_free', 'total_base_isc', 'total_isc',
            'total_base_other_taxes', 'total_other_taxes', 'total_taxes', 'total_value', 'total',
        ] as $field) {
            $attributes[$field] = $plan->{$field} ?? 0;
        }

        return DB::connection('tenant')->transaction(function () use ($attributes) {
            $subscription = new UserRelSuscriptionPlan();
            $subscription->fill($attributes);
            $subscription->push();

            SuscriptionOrder::create([
                'suscription_id' => $subscription->id,
                'type' => SuscriptionOrder::TYPE_SUSCRIPTION_ORDER,
                'status' => SuscriptionOrder::STATUS_PENDING,
                // primer cobro: solo los productos que aplican en él (apply_in_period)
                'amount' => $subscription->totalsForPeriod(1)['total'],
                'date_of_issue' => Carbon::now()->format('Y-m-d'),
                'date_of_due' => $subscription->getCurrentDateOfDue(),
            ]);

            $subscription->orders_created = 1;
            $subscription->save();

            return $subscription->fresh(['suscription_plan', 'cat_period']);
        });
    }

    /**
     * Estado de la suscripción guardado (normaliza el "canceled" del modelo).
     */
    public static function statusOf(UserRelSuscriptionPlan $subscription): ?string
    {
        $status = $subscription->subscription_status;

        return $status === 'canceled' ? self::STATUS_CANCELLED : $status;
    }

    /**
     * Activa, pausa o cancela. Cancelada y finalizada son estados finales.
     * Pausada (suspendida) y cancelada no generan órdenes ni recordatorios. Al
     * reactivar, si el próximo cobro ya pasó se reprograma desde hoy.
     */
    public function changeSubscriptionStatus(UserRelSuscriptionPlan $subscription, string $status): UserRelSuscriptionPlan
    {
        if ($status === 'canceled') {
            $status = self::STATUS_CANCELLED;
        }

        if (!in_array($status, [self::STATUS_AUTHORIZED, self::STATUS_PAUSED, self::STATUS_CANCELLED], true)) {
            throw new \Exception('Estado no permitido: usa authorized, paused o cancelled.');
        }

        $current = self::statusOf($subscription);

        if ($current === $status) {
            return $subscription;
        }

        if (in_array($current, [self::STATUS_CANCELLED, self::STATUS_FINISHED], true)) {
            throw new \Exception('La suscripción está ' . mb_strtolower(self::SUBSCRIPTION_STATUSES[$current]) . ' y ya no cambia de estado.');
        }

        DB::connection('tenant')->transaction(function () use ($subscription, $status, $current) {
            $subscription->subscription_status = $status;
            $subscription->save();

            if ($current === self::STATUS_PAUSED && $status === self::STATUS_AUTHORIZED) {
                $subscription->reprogramAfterReactivation();
            }
        });

        return $subscription;
    }

    /**
     * Elimina la suscripción con sus órdenes sin pagar. Si ya tiene órdenes
     * pagadas (historial de cobros con comprobante) no se elimina: se cancela.
     */
    public function deleteSubscription(UserRelSuscriptionPlan $subscription): void
    {
        $paid = SuscriptionOrder::where('suscription_id', $subscription->id)
            ->where('status', SuscriptionOrder::STATUS_PAID)
            ->count();

        if ($paid > 0) {
            throw new \Exception('La suscripción tiene órdenes pagadas y no se puede eliminar. Cancélala en su lugar.');
        }

        DB::connection('tenant')->transaction(function () use ($subscription) {
            SuscriptionOrder::where('suscription_id', $subscription->id)->get()->each->delete();

            SuscriptionOrderSchedule::query()
                ->where('suscription_id', $subscription->id)
                ->where('status', SuscriptionOrderSchedule::STATUS_PENDING)
                ->update([
                    'status' => SuscriptionOrderSchedule::STATUS_SKIPPED,
                    'error' => 'Suscripcion eliminada',
                    'processed_at' => Carbon::now(),
                ]);

            $subscription->delete();
        });
    }

    // ------------------------------------------------------------------ órdenes de cobro

    /**
     * Marca la orden como pagada y emite su comprobante (SuscriptionOrder::generate):
     * boleta (DNI) o factura (RUC) por el monto de la suscripción, con el cobro
     * en efectivo a la caja abierta del usuario. Todo o nada: si el comprobante
     * no se emite (sin caja abierta, sin serie...) la orden sigue como estaba.
     *
     * @return array {message: respuesta del envío a SUNAT o null}
     */
    public function markOrderPaid(SuscriptionOrder $order): array
    {
        return DB::connection('tenant')->transaction(function () use ($order) {
            $order = SuscriptionOrder::query()->lockForUpdate()->findOrFail($order->id);

            if ($order->status === SuscriptionOrder::STATUS_PAID) {
                throw new \Exception('La orden ya está pagada.');
            }
            if ($order->status === SuscriptionOrder::STATUS_CANCELED) {
                throw new \Exception('La orden está cancelada y no se puede cobrar.');
            }
            $this->assertHasSubscription($order);

            $order->status = SuscriptionOrder::STATUS_PAID;
            $order->date_of_payment = Carbon::now();

            $result = $this->generateOrFail($order);
            $order->save();

            return ['order' => $order, 'message' => $result['message'] ?? null];
        });
    }

    /**
     * Emite el comprobante de una orden ya pagada que quedó sin él (p. ej.
     * pagada desde el enlace de pago).
     */
    public function generateDocument(SuscriptionOrder $order): array
    {
        return DB::connection('tenant')->transaction(function () use ($order) {
            $order = SuscriptionOrder::query()->lockForUpdate()->findOrFail($order->id);

            if ($order->status !== SuscriptionOrder::STATUS_PAID) {
                throw new \Exception('Solo se emite el comprobante de una orden pagada: márcala como pagada.');
            }
            if ($order->documentable_id) {
                throw new \Exception('La orden ya tiene comprobante.');
            }
            $this->assertHasSubscription($order);

            $result = $this->generateOrFail($order);

            return ['order' => $order, 'message' => $result['message'] ?? null];
        });
    }

    public function rejectOrder(SuscriptionOrder $order): SuscriptionOrder
    {
        if (in_array($order->status, [SuscriptionOrder::STATUS_PAID, SuscriptionOrder::STATUS_CANCELED], true)) {
            throw new \Exception($order->status === SuscriptionOrder::STATUS_PAID
                ? 'La orden ya está pagada y no se puede rechazar.'
                : 'La orden está cancelada.');
        }

        $order->status = SuscriptionOrder::STATUS_REJECTED;
        $order->count_rejected_payments = (int) $order->count_rejected_payments + 1;
        $order->save();

        return $order;
    }

    /**
     * Motivo por el que no se puede avisar la orden por correo, o null.
     */
    public function notifyBlocker(SuscriptionOrder $order): ?string
    {
        if (in_array($order->status, [SuscriptionOrder::STATUS_PAID, SuscriptionOrder::STATUS_CANCELED], true)) {
            return $order->status === SuscriptionOrder::STATUS_PAID ? 'La orden ya está pagada.' : 'La orden está cancelada.';
        }

        $subscription = $order->suscription;
        if (!$subscription) {
            return 'La orden no pertenece a ninguna suscripción.';
        }

        $person = Person::find($subscription->parent_customer_id);
        if (!$person || !$person->email) {
            return 'El cliente no tiene correo registrado.';
        }

        return null;
    }

    /**
     * Envía el aviso de cobro por correo (mensaje de la configuración con el
     * enlace de pago), igual que el botón del web.
     */
    public function notifyOrder(SuscriptionOrder $order): SuscriptionOrder
    {
        if ($message = $this->notifyBlocker($order)) {
            throw new \Exception($message);
        }

        $result = $order->notification(['email']);

        if (!$result['success']) {
            throw new \Exception($result['message']);
        }

        return $order;
    }

    private function assertHasSubscription(SuscriptionOrder $order): void
    {
        if (!$order->suscription || !$order->suscription->suscription_plan) {
            throw new \Exception('La orden no pertenece a una suscripción con plan vigente.');
        }
    }

    /**
     * generate() devuelve null si la orden ya tenía comprobante y
     * {success: false, message} si no se pudo emitir.
     */
    private function generateOrFail(SuscriptionOrder $order): array
    {
        $result = $order->generate();

        if ($result !== null && empty($result['success'])) {
            throw new \Exception($result['message'] ?? 'No se pudo emitir el comprobante.');
        }

        return $result ?? [];
    }
}
