<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use App\Http\Requests\Tenant\EstablishmentRequest as WebEstablishmentRequest;

/**
 * Validación de establecimientos en la API: mismas reglas que el panel web, con el
 * id tomado de la URL.
 */
class EstablishmentRequest extends WebEstablishmentRequest
{
    use MergesRouteId;
}
