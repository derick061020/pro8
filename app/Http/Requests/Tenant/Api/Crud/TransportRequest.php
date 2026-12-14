<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use Modules\Dispatch\Http\Requests\TransportRequest as WebTransportRequest;

/**
 * Validación de vehículos en la API: mismas reglas que el panel web, con el
 * id tomado de la URL.
 */
class TransportRequest extends WebTransportRequest
{
    use MergesRouteId;
}
