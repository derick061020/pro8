<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\DispatcherRequest;
use Modules\Dispatch\Models\Dispatcher;

/**
 * CRUD API de transportistas (guías de remisión). Mismas reglas que
 * Modules\Dispatch DispatcherController: RUC válido y único, un solo
 * transportista por defecto.
 */
class DispatcherController extends CatalogCrudController
{
    protected $orderBy = 'name';

    protected $searchColumns = ['name', 'number'];

    protected $requestClass = DispatcherRequest::class;

    protected $exclusiveDefault = true;

    protected function model(): string
    {
        return Dispatcher::class;
    }

    protected function fields(): array
    {
        return ['identity_document_type_id', 'number', 'name', 'address', 'number_mtc', 'is_default', 'is_active'];
    }

    protected function label(): string
    {
        return 'Transportista';
    }
}
