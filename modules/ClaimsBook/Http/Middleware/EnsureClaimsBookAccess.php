<?php

namespace Modules\ClaimsBook\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * El panel del Libro de Reclamaciones exige el módulo claims_book: la ruta no pasaba
 * por RedirectModule y bastaba escribir la URL para entrar (y operar por ajax).
 */
class EnsureClaimsBookAccess
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        // Misma regla que RedirectModule: un usuario sin módulos asignados no
        // tiene restricciones.
        if ($user && count($user->getModules() ?? []) > 0 && !$user->searchModule('claims_book')) {
            if ($request->ajax() || $request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes acceso al Libro de Reclamaciones.',
                ], 403);
            }

            abort(403, 'No tienes acceso al Libro de Reclamaciones.');
        }

        return $next($request);
    }
}
