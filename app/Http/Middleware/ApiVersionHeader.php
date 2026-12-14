<?php

namespace App\Http\Middleware;

use App\Support\ApiVersion;
use Closure;
use Illuminate\Http\Request;

class ApiVersionHeader
{
    /**
     * Agrega X-Api-Level a toda respuesta api/*: la app la revisa en cada
     * llamada y se bloquea si el servidor queda por debajo de su mínimo aunque
     * la sesión ya estuviera abierta (ver App\Support\ApiVersion).
     */
    public function handle(Request $request, Closure $next)
    {
        $response = $next($request);

        if (isset($response->headers)) {
            $response->headers->set('X-Api-Level', (string) ApiVersion::LEVEL);
        }

        return $response;
    }
}
