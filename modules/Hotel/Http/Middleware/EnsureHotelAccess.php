<?php

namespace Modules\Hotel\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Acceso al módulo Hoteles también para las peticiones ajax.
 *
 * RedirectModule deja pasar todo lo que llega por ajax, y en Hoteles todas las
 * acciones (check-in, check-out, consumos, borrar habitaciones...) son ajax:
 * un usuario sin el módulo veía el menú oculto pero podía operar igual.
 */
class EnsureHotelAccess
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();
        // el usuario "marcador" ya está limitado a la pantalla de marcar (KioskOnlyUser)
        if ($user && $user->type === 'marcador') {
            return $next($request);
        }

        // Misma regla que RedirectModule: un usuario sin módulos asignados no
        // tiene restricciones.
        if ($user && count($user->getModules() ?? []) > 0 && !$user->searchModule('hotels')) {
            if ($request->ajax() || $request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes acceso al módulo Hoteles.',
                ], 403);
            }

            abort(403, 'No tienes acceso al módulo Hoteles.');
        }

        return $next($request);
    }
}
