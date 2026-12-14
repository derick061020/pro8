<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Exige un módulo y/o un nivel también en las peticiones ajax, que RedirectModule
 * y RedirectModuleLevel dejan pasar sin revisar.
 *
 * Uso: ->middleware('access:module=digemid') o ->middleware('access:level=configuration_company')
 * Se pueden combinar: 'access:module=digemid,level=digemid'.
 *
 * Misma regla que esos middlewares: un usuario sin módulos (o sin niveles) asignados
 * no tiene restricciones.
 */
class EnsureAccess
{
    public function handle(Request $request, Closure $next, ...$rules)
    {
        $user = $request->user();
        if (!$user) {
            return $next($request);
        }

        foreach ($rules as $rule) {
            [$type, $value] = array_pad(explode('=', $rule, 2), 2, null);

            if ($type === 'module' && count($user->getModules() ?? []) > 0 && !$user->searchModule($value)) {
                // El nombre del módulo, para que la página 403 diga qué falta
                $name = \App\Models\Tenant\Module::where('value', $value)->value('description');

                return $this->deny($request, $name ? "No tienes acceso al módulo {$name}." : null);
            }

            if ($type === 'level' && count($user->getLevels() ?? []) > 0 && !$user->searchLevel($value)) {
                return $this->deny($request);
            }
        }

        return $next($request);
    }

    private function deny(Request $request, ?string $message = null)
    {
        $message = $message ?: 'No tienes permiso para realizar esta acción.';

        if ($request->ajax() || $request->expectsJson()) {
            return response()->json(['success' => false, 'message' => $message], 403);
        }

        abort(403, $message);
    }
}
