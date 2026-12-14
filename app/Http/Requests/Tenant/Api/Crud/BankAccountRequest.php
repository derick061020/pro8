<?php

namespace App\Http\Requests\Tenant\Api\Crud;

use App\Http\Requests\Tenant\BankAccountRequest as WebBankAccountRequest;

/**
 * Validación de cuentas bancarias en la API: mismas reglas que el panel web, con el
 * id tomado de la URL.
 */
class BankAccountRequest extends WebBankAccountRequest
{
    use MergesRouteId;
}
