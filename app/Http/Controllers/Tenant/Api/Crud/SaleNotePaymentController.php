<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\SaleNotePaymentRequest;

/**
 * Pagos de notas de venta (ver RecordPaymentController).
 */
class SaleNotePaymentController extends RecordPaymentController
{
    protected function type(): string
    {
        return 'sale_note';
    }

    protected function requestClass(): string
    {
        return SaleNotePaymentRequest::class;
    }
}
