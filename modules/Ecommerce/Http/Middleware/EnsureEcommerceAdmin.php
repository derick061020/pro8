<?php

namespace Modules\Ecommerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Administración de la tienda virtual: además de una sesión del panel (`auth`, guard web), el usuario
 * necesita el módulo de tienda virtual. Los clientes de la tienda inician sesión con otro guard
 * (`ecommerce`) y nunca pasan por aquí. Va después de `auth`.
 *
 * Las pantallas ya se ocultan a quien no tiene el módulo (`redirect.module`), pero esa redirección no
 * actúa sobre las peticiones AJAX: sin esta comprobación, cualquier usuario del panel, por ejemplo un
 * vendedor, podía leer o cambiar la configuración de pagos llamando a las rutas directamente.
 */
class EnsureEcommerceAdmin
{
    public function handle(Request $request, Closure $next)
    {
        // Siempre el guard del panel: un cliente de la tienda (guard ecommerce) no es un usuario del panel.
        $user = $request->user('web');
        $modules = $user ? $user->getModules() : null;

        $allowed = $modules && $modules->contains(function ($module) {
            return $module->value === 'ecommerce';
        });

        if ($allowed) {
            return $next($request);
        }

        // El manejador de errores de la aplicación convierte cualquier `abort()` de una petición AJAX en un
        // 500 sin mensaje; la pantalla necesita el 403 y un texto que mostrar.
        if ($request->expectsJson()) {
            return response()->json([
                'success' => false,
                'message' => 'No tiene permiso para administrar la tienda virtual.',
            ], 403);
        }

        abort(403);
    }
}
