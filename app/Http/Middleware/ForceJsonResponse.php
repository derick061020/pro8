<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class ForceJsonResponse
{
    /**
     * Las rutas api/* siempre esperan JSON: sin esto, un token inválido
     * redirige al login web y el cliente recibe HTML en lugar de un 401.
     */
    public function handle(Request $request, Closure $next)
    {
        $request->headers->set('Accept', 'application/json');

        return $next($request);
    }
}
