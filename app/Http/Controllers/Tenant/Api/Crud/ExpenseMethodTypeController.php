<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Modules\Expense\Models\ExpenseMethodType;
use Modules\Expense\Models\ExpensePayment;

/**
 * CRUD API de métodos de gasto (catálogo antiguo de pagos de gasto).
 */
class ExpenseMethodTypeController extends CatalogCrudController
{
    protected $feminine = false;

    protected function model(): string
    {
        return ExpenseMethodType::class;
    }

    protected function fields(): array
    {
        return ['description', 'has_card'];
    }

    protected function label(): string
    {
        return 'Método de gasto';
    }

    protected function rules(Request $request, ?Model $record): array
    {
        return [
            'description' => ['required', 'string', 'max:255'],
            'has_card' => ['nullable', 'boolean'],
        ];
    }

    protected function present(Model $record): array
    {
        $data = parent::present($record);
        $data['has_card'] = (bool) $record->has_card;

        return $data;
    }

    protected function inUseMessage(Model $record): ?string
    {
        return ExpensePayment::where('expense_method_type_id', $record->id)->exists()
            ? 'El método está siendo usado por pagos de gastos, no se puede eliminar.'
            : null;
    }
}
