<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\Tenant\Configuration;
use App\Helpers\UserControlHelper;
use App\Support\ResellerLimits;


class LockedTenant
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle($request, Closure $next)
    {
        // No está en middlewarePriority y puede correr antes que tenant.required: en un host
        // sin tenant (dominio del sistema, tenant borrado) la consulta daba 500 en vez de 404.
        if (!app(\Hyn\Tenancy\Contracts\CurrentHostname::class)) {
            abort(404);
        }

        // solo la columna que se evalúa: la fila de configuración tiene ~250 columnas
        // y este middleware corre en cada petición del tenant
        $configuration = Configuration::query()->select('locked_tenant')->first();
        if(null === $configuration) {
            $configuration = new Configuration();
        }

        if($configuration->isLockedTenant()){
            abort(403);
        }

        // el límite es de toda la instalación: se bloquean todos los tenants hasta que el
        // admin libere espacio desde el panel reseller y la siguiente medición lo confirme
        if (ResellerLimits::storageLimitExceeded()) {
            $message = 'SE SUPERÓ EL LÍMITE DE ALMACENAMIENTO, COMUNICARSE CON EL ADMINISTRADOR';

            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json(['success' => false, 'message' => $message], 403);
            }

            return response()->view('errors.storage_limit', ['message' => $message], 403);
        }

        UserControlHelper::checkActiveUser();

        return $next($request);
    }
}
