<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use Modules\Dispatch\Http\Requests\DispatcherRequest as WebDispatcherRequest;

/**
 * Validación de transportistas en la API: mismas reglas que el panel web, con el
 * id tomado de la URL.
 */
class DispatcherRequest extends WebDispatcherRequest
{
    use MergesRouteId;
}
