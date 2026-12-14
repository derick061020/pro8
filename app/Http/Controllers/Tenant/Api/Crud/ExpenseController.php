<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\CoreFacturalo\Requests\Inputs\Common\PersonInput;
use App\Services\Crud\FinanceRecordCrudService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Modules\Expense\Models\Expense;
use Modules\MobileApp\Http\Requests\Api\FinanceExpenseRequest;

/**
 * Gastos: listar (?date_start&date_end&state_type_id&expense_reason_id&search),
 * ver, editar datos no monetarios, registrar (mismas reglas y campos que
 * POST /api/finances/expense: FinanceExpenseRequest) y anular (409 si ya está
 * anulado o pertenece a una caja cerrada del usuario).
 */
class ExpenseController extends FinanceRecordController
{
    protected function model(): string
    {
        return Expense::class;
    }

    /**
     * POST /api/expenses
     */
    public function store(FinanceExpenseRequest $request, FinanceRecordCrudService $service)
    {
        return $this->storeWith(fn () => $service->storeExpense($request), 'Gasto registrado');
    }

    /**
     * POST /api/expenses/{id}/void
     */
    public function void($id, FinanceRecordCrudService $service)
    {
        return $this->voidWith($this->findScoped(Expense::class, $id), fn ($record) => $service->voidExpense($record));
    }

    protected function relations(): array
    {
        return ['state_type', 'expense_type', 'expense_reason'];
    }

    protected function editableRules(): array
    {
        return [
            'number' => ['sometimes', 'nullable', 'string', 'max:255'],
            'expense_type_id' => ['sometimes', 'integer', 'exists:tenant.expense_types,id'],
            'expense_reason_id' => ['sometimes', 'integer', 'exists:tenant.expense_reasons,id'],
            'supplier_id' => ['sometimes', 'integer', 'exists:tenant.persons,id'],
        ];
    }

    protected function beforeSave(Model $record, array $data): void
    {
        if (array_key_exists('supplier_id', $data)) {
            $record->supplier = PersonInput::set($data['supplier_id']);
        }
    }

    protected function filterIndex($query, Request $request): void
    {
        if ($request->filled('expense_reason_id')) {
            $query->where('expense_reason_id', $request->input('expense_reason_id'));
        }
        if ($request->filled('expense_type_id')) {
            $query->where('expense_type_id', $request->input('expense_type_id'));
        }
    }
}
