<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Database\Eloquent\Model;
use Modules\Expense\Models\ExpenseType;
use Modules\Expense\Models\Expense;

/**
 * CRUD API de tipos de comprobante de gasto.
 */
class ExpenseTypeController extends CatalogCrudController
{
    protected $feminine = false;

    protected function model(): string
    {
        return ExpenseType::class;
    }

    protected function fields(): array
    {
        return ['description'];
    }

    protected function label(): string
    {
        return 'Tipo de gasto';
    }

    protected function inUseMessage(Model $record): ?string
    {
        return Expense::where('expense_type_id', $record->id)->exists()
            ? 'El tipo está siendo usado por gastos registrados, no se puede eliminar.'
            : null;
    }
}
