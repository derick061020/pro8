<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Resources\Tenant\Api\Crud\PaymentResource;
use App\Services\Crud\PaymentCrudService;
use Illuminate\Http\Request;

/**
 * Pagos de un registro (gasto, compra, nota de venta):
 *
 *   GET    /api/{registros}/{id}/payments   pagos + total/pagado/pendiente
 *   POST   /api/{registros}/{id}/payments   registrar pago
 *   DELETE /api/{registro}-payments/{id}    eliminar pago (409 si su caja está cerrada)
 *
 * El registro se busca con whereTypeUser(): un vendedor solo paga lo suyo (403).
 */
abstract class RecordPaymentController extends CrudController
{
    /** Clave de PaymentCrudService::TYPES */
    abstract protected function type(): string;

    /** FormRequest del web que valida el pago */
    abstract protected function requestClass(): string;

    /** @var PaymentCrudService */
    protected $service;

    public function __construct(PaymentCrudService $service)
    {
        $this->service = $service;
    }

    public function index($id)
    {
        $parent = $this->parent($id);

        return $this->ok([
            'summary' => $this->service->summary($this->type(), $parent),
            'payments' => PaymentResource::collection($this->service->paymentsOf($this->type(), $parent))->resolve(),
        ]);
    }

    public function store(Request $request, $id)
    {
        $parent = $this->parent($id);

        if ($parent->state_type_id === '11') {
            return $this->fail('El registro está anulado: no se le pueden registrar pagos.', 409);
        }

        [, , $column] = PaymentCrudService::TYPES[$this->type()];
        $request->merge([$column => $parent->id, 'id' => null]);
        $validated = app($this->requestClass());

        try {
            $payment = $this->service->store($this->type(), $parent, $validated->except(['id']));
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->created([
            'payment' => (new PaymentResource($payment))->resolve(),
            'summary' => $this->service->summary($this->type(), $parent->fresh()),
        ], 'Pago registrado con éxito');
    }

    public function destroy($id)
    {
        [, $payment_class, $column] = PaymentCrudService::TYPES[$this->type()];
        $payment = $this->findOr404($payment_class, $id);
        $parent = $this->parent($payment->{$column});

        try {
            $this->service->delete($this->type(), $payment);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok([
            'id' => (int) $id,
            'summary' => $this->service->summary($this->type(), $parent->fresh()),
        ], 'Pago eliminado con éxito');
    }

    protected function parent($id)
    {
        [$parent_class] = PaymentCrudService::TYPES[$this->type()];

        return $this->findScoped($parent_class, $id);
    }
}
