<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Document;
use App\Services\Crud\SubscriptionCrudService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Modules\FullSuscription\Models\Tenant\SuscriptionOrder;

/**
 * Órdenes de cobro de las suscripciones (suscription_orders, una por
 * periodo) y recibos (órdenes pagadas con su comprobante).
 *
 * Pagar una orden emite el comprobante con la misma lógica del web
 * (SuscriptionOrder::generate → SuscriptionDocumentService): boleta si el
 * cliente tiene DNI, factura si tiene RUC, por el monto de la suscripción y
 * con el cobro en efectivo (método 01) a la caja abierta del usuario.
 *
 * Como el web, cualquier usuario (administrador o vendedor) puede listar,
 * pagar, rechazar, avisar y emitir el comprobante.
 */
class SubscriptionOrderController extends CrudController
{
    /** @var SubscriptionCrudService */
    protected $service;

    protected const STATUSES = [
        SuscriptionOrder::STATUS_PENDING, SuscriptionOrder::STATUS_PAID, SuscriptionOrder::STATUS_REJECTED,
        SuscriptionOrder::STATUS_EXPIRED, SuscriptionOrder::STATUS_CANCELED,
    ];

    public function __construct(SubscriptionCrudService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $request->validate([
            'status' => ['nullable', 'string', 'max:100'],
            'customer_id' => ['nullable', 'integer'],
            'plan_id' => ['nullable', 'integer'],
            'subscription_id' => ['nullable', 'integer'],
            'date_field' => ['nullable', Rule::in(['issue', 'due', 'payment'])],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_from'],
        ]);

        // status admite uno o varios separados por coma: pending,rejected,expired
        $statuses = array_values(array_filter(array_map('trim', explode(',', (string) $request->input('status')))));
        if ($invalid = array_diff($statuses, self::STATUSES)) {
            return response()->json(['success' => false, 'message' => ['status' => [
                'Estado no válido: ' . implode(', ', $invalid) . '. Usa ' . implode(', ', self::STATUSES) . '.',
            ]]], 422);
        }

        $query = $this->filtered($request)->orderBy('id', 'desc');

        if ($statuses) {
            $query->whereIn('status', $statuses);
        }

        return $this->paginated($query, $request, fn ($row) => $this->present($row));
    }

    public function show($id)
    {
        return $this->ok($this->present($this->find($id)));
    }

    /**
     * Marca la orden como pagada y emite su comprobante. Requiere caja abierta
     * del usuario (el cobro es en efectivo).
     */
    public function pay($id)
    {
        $order = $this->find($id);

        try {
            $result = $this->service->markOrderPaid($order);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->present($this->find($id)), $this->documentMessage('Orden pagada', $result['message']));
    }

    public function reject($id)
    {
        try {
            $order = $this->service->rejectOrder($this->find($id));
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->present($order), 'Orden rechazada');
    }

    /**
     * Aviso de cobro por correo al cliente (mensaje configurado con el enlace
     * de pago).
     */
    public function notify($id)
    {
        try {
            $order = $this->service->notifyOrder($this->find($id));
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->present($order->fresh()), 'Notificación enviada');
    }

    /**
     * Aviso de cobro a varias órdenes: envía las que se pueden y devuelve
     * cuáles se omitieron y por qué.
     */
    public function notifyMany(Request $request)
    {
        $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:100'],
            'ids.*' => ['required', 'integer', 'distinct'],
        ]);

        $ids = array_map('intval', $request->input('ids'));
        $orders = SuscriptionOrder::query()->with('suscription')->whereIn('id', $ids)->get()->keyBy('id');

        $sent = [];
        $skipped = [];

        foreach ($ids as $id) {
            $order = $orders->get($id);

            if (!$order) {
                $skipped[] = ['id' => $id, 'reason' => 'Registro no encontrado.'];
                continue;
            }

            if ($reason = $this->service->notifyBlocker($order)) {
                $skipped[] = ['id' => $id, 'reason' => $reason];
                continue;
            }

            $order->notification(['email']);
            $sent[] = $id;
        }

        return $this->ok(['sent' => $sent, 'skipped' => $skipped],
            count($sent) . ' notificación(es) enviada(s)' . ($skipped ? ', ' . count($skipped) . ' omitida(s)' : ''));
    }

    // ------------------------------------------------------------------ recibos

    /**
     * Órdenes pagadas (recibos), con o sin comprobante emitido.
     */
    public function receipts(Request $request)
    {
        $request->validate([
            'has_document' => ['nullable', 'boolean'],
            'customer_id' => ['nullable', 'integer'],
            'plan_id' => ['nullable', 'integer'],
            'subscription_id' => ['nullable', 'integer'],
            'date_field' => ['nullable', Rule::in(['issue', 'due', 'payment'])],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_from'],
        ]);

        $request->merge(['date_field' => $request->input('date_field', 'payment')]);

        $query = $this->filtered($request)
            ->where('status', SuscriptionOrder::STATUS_PAID)
            ->orderBy('id', 'desc');

        if ($request->filled('has_document')) {
            $request->boolean('has_document') ? $query->whereNotNull('documentable_id') : $query->whereNull('documentable_id');
        }

        return $this->paginated($query, $request, fn ($row) => $this->present($row));
    }

    /**
     * Totales del módulo: cobrado, órdenes pagadas, rechazadas y pendientes.
     */
    public function statistics()
    {
        $row = SuscriptionOrder::query()
            ->where('type', SuscriptionOrder::TYPE_SUSCRIPTION_ORDER)
            ->selectRaw("
                COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0) as total_collected,
                COUNT(CASE WHEN status = 'paid' THEN 1 END) as total_paid,
                COUNT(CASE WHEN status IN ('canceled', 'rejected') THEN 1 END) as total_rejected,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as total_pending,
                COUNT(CASE WHEN status = 'expired' THEN 1 END) as total_expired
            ")->first();

        return $this->ok([
            'total_collected' => round((float) $row->total_collected, 2),
            'total_paid' => (int) $row->total_paid,
            'total_rejected' => (int) $row->total_rejected,
            'total_pending' => (int) $row->total_pending,
            'total_expired' => (int) $row->total_expired,
        ]);
    }

    /**
     * Emite el comprobante de una orden pagada que quedó sin él.
     */
    public function generateDocument($id)
    {
        $order = $this->find($id);

        try {
            $result = $this->service->generateDocument($order);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok($this->present($this->find($id)), $this->documentMessage('Comprobante emitido', $result['message']));
    }

    // ------------------------------------------------------------------ internos

    protected function filtered(Request $request)
    {
        $query = SuscriptionOrder::query()
            ->with(['suscription.suscription_plan', 'documentable'])
            ->where('type', SuscriptionOrder::TYPE_SUSCRIPTION_ORDER);

        if ($request->filled('subscription_id')) {
            $query->where('suscription_id', (int) $request->input('subscription_id'));
        }

        if ($request->filled('customer_id')) {
            $query->whereHas('suscription', fn ($q) => $q->where('parent_customer_id', (int) $request->input('customer_id')));
        }

        if ($request->filled('plan_id')) {
            $query->whereHas('suscription', fn ($q) => $q->where('suscription_plan_id', (int) $request->input('plan_id')));
        }

        $column = ['issue' => 'date_of_issue', 'due' => 'date_of_due', 'payment' => 'date_of_payment'][$request->input('date_field', 'issue')] ?? 'date_of_issue';

        if ($request->filled('date_from')) {
            $query->whereDate($column, '>=', $request->input('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->whereDate($column, '<=', $request->input('date_to'));
        }

        return $query;
    }

    protected function find($id): SuscriptionOrder
    {
        $order = SuscriptionOrder::query()
            ->with(['suscription.suscription_plan', 'documentable'])
            ->where('type', SuscriptionOrder::TYPE_SUSCRIPTION_ORDER)
            ->find($id);

        if (!$order) {
            $this->abortWith('Registro no encontrado.', 404);
        }

        return $order;
    }

    protected function documentMessage(string $prefix, ?string $sunat): string
    {
        return $sunat ? "{$prefix}. Comprobante: {$sunat}" : $prefix;
    }

    protected function present(SuscriptionOrder $order): array
    {
        $subscription = $order->suscription;
        $customer = $subscription ? (array) ($subscription->parent_customer ?: []) : [];
        $document = $order->documentable;

        return [
            'id' => (int) $order->id,
            'number' => $order->number,
            'status' => $order->status,
            'status_description' => $order->getStatus($order->status),
            'amount' => (float) $order->amount,
            'currency_type_id' => optional($subscription)->currency_type_id ?: 'PEN',
            'date_of_issue' => optional($order->date_of_issue)->format('Y-m-d'),
            'date_of_due' => optional($order->date_of_due)->format('Y-m-d'),
            'date_of_payment' => optional($order->date_of_payment)->format('Y-m-d H:i:s'),
            'subscription_id' => $order->suscription_id !== null ? (int) $order->suscription_id : null,
            'plan_id' => $subscription ? (int) $subscription->suscription_plan_id : null,
            'plan_name' => optional(optional($subscription)->suscription_plan)->name,
            'customer_id' => $subscription ? (int) $subscription->parent_customer_id : null,
            'customer_name' => $customer['name'] ?? null,
            'customer_number' => $customer['number'] ?? null,
            'count_notification' => (int) $order->count_notification,
            'date_notification' => optional($order->date_notification)->format('Y-m-d H:i:s'),
            'count_rejected_payments' => (int) $order->count_rejected_payments,
            'payment_url' => $order->external_id ? $order->getUrl() : null,
            'document' => $document instanceof Document ? [
                'id' => (int) $document->id,
                'document_type_id' => $document->document_type_id,
                'number_full' => $document->number_full,
                'date_of_issue' => optional($document->date_of_issue)->format('Y-m-d'),
                'total' => (float) $document->total,
                'state_type_id' => $document->state_type_id,
                'download_pdf' => $document->download_external_pdf,
            ] : null,
        ];
    }
}
