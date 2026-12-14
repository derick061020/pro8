<?php

namespace Modules\DocumentaryProcedure\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Trámite documentario exige el módulo documentary-procedure: bastaba escribir
 * la URL para entrar (y operar por ajax) aunque el usuario no tuviera el módulo.
 */
class EnsureDocumentaryProcedureAccess
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        // Misma regla que RedirectModule: un usuario sin módulos asignados no
        // tiene restricciones.
        if ($user && count($user->getModules() ?? []) > 0 && !$user->searchModule('documentary-procedure')) {
            if ($request->ajax() || $request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No tienes acceso a Trámite documentario.',
                ], 403);
            }

            abort(403, 'No tienes acceso a Trámite documentario.');
        }

        return $next($request);
    }
}
