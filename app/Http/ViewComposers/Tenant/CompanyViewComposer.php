<?php

namespace App\Http\ViewComposers\Tenant;

use App\Models\Tenant\Company;
use App\Support\RequestMemo;

class CompanyViewComposer
{
    public function compose($view)
    {
        // Se compone en varias vistas del layout por request: una sola consulta.
        $view->vc_company = RequestMemo::remember('vc_company', fn () => Company::first());
    }
}
