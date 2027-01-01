<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Usuario "marcador" (Junior 01/01/2027): solo sirve para la pantalla de marcar asistencia.
 * Se deja abierto en la PC o el celular de recepción; cualquier otra página lo devuelve a la
 * pantalla de marcar y las peticiones ajax se rechazan.
 */
class KioskOnlyUser
{
    private const ALLOWED = [
        'hotels/attendance/kiosk',
        'hotels/attendance/device-status',
        'hotels/attendance/mark',
        'logout',
    ];

    public function handle(Request $request, Closure $next)
    {
        $user = null;
        try {
            $user = auth()->user();
        } catch (\Throwable $e) {
            $user = null;
        }
        if (!$user || ($user->type ?? null) !== 'marcador') {
            return $next($request);
        }

        $path = trim($request->path(), '/');
        if (in_array($path, self::ALLOWED, true)) {
            return $next($request);
        }
        if ($request->ajax() || $request->expectsJson()) {
            return response()->json(['success' => false, 'message' => 'Este usuario solo puede marcar asistencia.'], 403);
        }

        return redirect('/hotels/attendance/kiosk');
    }
}
