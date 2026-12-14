<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\TransportRequest;
use Modules\Dispatch\Models\Transport;

/**
 * CRUD API de vehículos (guías de remisión). Mismas reglas que
 * Modules\Dispatch TransportController: placa única y un solo vehículo por defecto.
 */
class TransportController extends CatalogCrudController
{
    protected $orderBy = 'plate_number';

    protected $searchColumns = ['plate_number', 'brand', 'model'];

    protected $requestClass = TransportRequest::class;

    protected $exclusiveDefault = true;

    protected function model(): string
    {
        return Transport::class;
    }

    protected function fields(): array
    {
        return ['plate_number', 'model', 'brand', 'tuc', 'is_default', 'is_active'];
    }

    protected function label(): string
    {
        return 'Vehículo';
    }
}
