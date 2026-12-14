<?php

namespace App\Http\Middleware;

use Closure;
use Hyn\Tenancy\Contracts\CurrentHostname;
use Illuminate\Http\Request;

/**
 * Las rutas del tenant ya no llevan Route::domain($hostname->fqdn) (así se
 * pueden cachear con route:cache: un solo conjunto de rutas para todos los
 * hosts). Este middleware las limita a requests con un tenant identificado:
 * en el dominio del sistema o en un host desconocido responden 404, igual que
 * cuando no estaban registradas.
 */
class TenantRequired
{
    public function handle(Request $request, Closure $next)
    {
        if (!app(CurrentHostname::class)) {
            abort(404);
        }

        return $next($request);
    }
}
