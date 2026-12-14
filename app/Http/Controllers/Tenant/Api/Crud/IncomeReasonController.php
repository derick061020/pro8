<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Database\Eloquent\Model;
use Modules\Finance\Models\IncomeReason;
use Modules\Finance\Models\Income;

/**
 * CRUD API de motivos de ingreso.
 */
class IncomeReasonController extends CatalogCrudController
{
    protected $feminine = false;

    protected function model(): string
    {
        return IncomeReason::class;
    }

    protected function fields(): array
    {
        return ['description'];
    }

    protected function label(): string
    {
        return 'Motivo de ingreso';
    }

    protected function inUseMessage(Model $record): ?string
    {
        return Income::where('income_reason_id', $record->id)->exists()
            ? 'El motivo está siendo usado por ingresos registrados, no se puede eliminar.'
            : null;
    }
}
