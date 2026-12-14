<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Database\Eloquent\Model;
use Modules\Expense\Models\ExpenseReason;
use Modules\Expense\Models\Expense;

/**
 * CRUD API de motivos de gasto.
 */
class ExpenseReasonController extends CatalogCrudController
{
    protected $feminine = false;

    protected function model(): string
    {
        return ExpenseReason::class;
    }

    protected function fields(): array
    {
        return ['description'];
    }

    protected function label(): string
    {
        return 'Motivo de gasto';
    }

    protected function inUseMessage(Model $record): ?string
    {
        return Expense::where('expense_reason_id', $record->id)->exists()
            ? 'El motivo está siendo usado por gastos registrados, no se puede eliminar.'
            : null;
    }
}
