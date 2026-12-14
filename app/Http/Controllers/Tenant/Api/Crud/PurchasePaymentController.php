<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Modules\Purchase\Http\Requests\PurchasePaymentRequest;

/**
 * Pagos de compras (ver RecordPaymentController).
 */
class PurchasePaymentController extends RecordPaymentController
{
    protected function type(): string
    {
        return 'purchase';
    }

    protected function requestClass(): string
    {
        return PurchasePaymentRequest::class;
    }
}
