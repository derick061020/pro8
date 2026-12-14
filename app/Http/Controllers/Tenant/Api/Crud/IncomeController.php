<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Services\Crud\FinanceRecordCrudService;
use Illuminate\Http\Request;
use Modules\Finance\Models\Income;
use Modules\MobileApp\Http\Requests\Api\FinanceIncomeRequest;

/**
 * Ingresos: listar (?date_start&date_end&state_type_id&income_reason_id&search),
 * ver, editar datos no monetarios, registrar (mismas reglas y campos que
 * POST /api/finances/income: FinanceIncomeRequest) y anular (409 si ya está
 * anulado; como en el web, una caja cerrada no lo impide: el libro de caja
 * refleja la reversión en la siguiente caja del cajero).
 */
class IncomeController extends FinanceRecordController
{
    protected function model(): string
    {
        return Income::class;
    }

    /**
     * POST /api/incomes
     */
    public function store(FinanceIncomeRequest $request, FinanceRecordCrudService $service)
    {
        return $this->storeWith(fn () => $service->storeIncome($request), 'Ingreso registrado');
    }

    /**
     * POST /api/incomes/{id}/void
     */
    public function void($id, FinanceRecordCrudService $service)
    {
        return $this->voidWith($this->findScoped(Income::class, $id), fn ($record) => $service->voidIncome($record));
    }

    protected function relations(): array
    {
        return ['state_type', 'income_type', 'income_reason'];
    }

    protected function editableRules(): array
    {
        return [
            // La columna income.number es entera.
            'number' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'income_type_id' => ['sometimes', 'integer', 'exists:tenant.income_types,id'],
            'income_reason_id' => ['sometimes', 'integer', 'exists:tenant.income_reasons,id'],
            'customer' => ['sometimes', 'string', 'max:255'],
        ];
    }

    protected function filterIndex($query, Request $request): void
    {
        if ($request->filled('income_reason_id')) {
            $query->where('income_reason_id', $request->input('income_reason_id'));
        }
        if ($request->filled('income_type_id')) {
            $query->where('income_type_id', $request->input('income_type_id'));
        }
    }
}
