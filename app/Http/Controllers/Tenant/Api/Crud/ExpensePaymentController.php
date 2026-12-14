<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Modules\Expense\Http\Requests\ExpensePaymentRequest;

/**
 * Pagos de gastos (ver RecordPaymentController).
 */
class ExpensePaymentController extends RecordPaymentController
{
    protected function type(): string
    {
        return 'expense';
    }

    protected function requestClass(): string
    {
        return ExpensePaymentRequest::class;
    }
}
