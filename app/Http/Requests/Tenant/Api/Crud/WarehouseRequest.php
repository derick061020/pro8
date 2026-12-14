<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use Modules\Inventory\Http\Requests\WarehouseRequest as WebWarehouseRequest;

/**
 * Validación de almacenes en la API: mismas reglas que el panel web, con el
 * id tomado de la URL.
 */
class WarehouseRequest extends WebWarehouseRequest
{
    use MergesRouteId;
}
