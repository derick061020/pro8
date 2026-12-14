<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use Modules\Dispatch\Http\Requests\DriverRequest as WebDriverRequest;

/**
 * Validación de conductores en la API: mismas reglas que el panel web, con el
 * id tomado de la URL.
 */
class DriverRequest extends WebDriverRequest
{
    use MergesRouteId;
}
