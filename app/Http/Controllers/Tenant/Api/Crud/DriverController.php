<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\DriverRequest;
use Modules\Dispatch\Models\Driver;

/**
 * CRUD API de conductores (guías de remisión). Mismas reglas que
 * Modules\Dispatch DriverController: número único y un solo conductor por defecto.
 */
class DriverController extends CatalogCrudController
{
    protected $orderBy = 'name';

    protected $searchColumns = ['name', 'number', 'license'];

    protected $requestClass = DriverRequest::class;

    protected $exclusiveDefault = true;

    protected function model(): string
    {
        return Driver::class;
    }

    protected function fields(): array
    {
        return ['identity_document_type_id', 'number', 'name', 'license', 'telephone', 'is_default', 'is_active'];
    }

    protected function label(): string
    {
        return 'Conductor';
    }
}
