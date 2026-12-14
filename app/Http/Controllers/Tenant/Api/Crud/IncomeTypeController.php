<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Database\Eloquent\Model;
use Modules\Finance\Models\IncomeType;
use Modules\Finance\Models\Income;

/**
 * CRUD API de tipos de comprobante de ingreso.
 */
class IncomeTypeController extends CatalogCrudController
{
    protected $feminine = false;

    protected function model(): string
    {
        return IncomeType::class;
    }

    protected function fields(): array
    {
        return ['description'];
    }

    protected function label(): string
    {
        return 'Tipo de ingreso';
    }

    protected function inUseMessage(Model $record): ?string
    {
        return Income::where('income_type_id', $record->id)->exists()
            ? 'El tipo está siendo usado por ingresos registrados, no se puede eliminar.'
            : null;
    }
}
