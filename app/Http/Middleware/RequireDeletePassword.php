<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Clave de eliminación. Si la empresa configuró una (Configuración → Seguridad),
 * toda eliminación (DELETE y las rutas de ALSO) de un usuario logueado debe traer la cabecera
 * X-Delete-Password con esa clave. Si no la trae o no coincide responde 403 con
 * `delete_password_required`, y el interceptor de axios (resources/js/app.js)
 * pide la clave y reintenta. Sin clave configurada no cambia nada.
 */
class RequireDeletePassword
{
    // Rutas que ya piden su propia clave (aceptan también la de eliminación).
    private const EXCEPT = [
        '#^hotels/rooms/\d+/delete$#',
        // Observaciones de recepción: a pedido del hotel no piden clave.
        '#^hotels/reception/\d+/observations/notes/\d+$#',
    ];

    // Eliminaciones que no usan el método DELETE.
    private const ALSO = [
        '#^documents/remove/#',
        '#^purchases/delete/#',
        '#(^|/)item/destroy/#',
        '#^items/destroyMassive$#',
        '#^tags/delete/#',
        '#^options/delete_(documents|items)$#',
        '#^hotels/income-report/payments/\d+/remove$#',
        // Historial de la habitación (revertir) y pagos (revertir pago).
        '#^hotels/reception/\d+/history/\d+/revert$#',
        '#^hotels/reception/\d+/reverse-payment$#',
        // Cambio de tarifa desde el checkout (Junior, 26/12): con clave y motivo.
        '#^hotels/reception/\d+/rent/change-rate$#',
    ];

    public function handle($request, Closure $next)
    {
        if (!auth()->check() || !$this->isDeletion($request)) {
            return $next($request);
        }

        foreach (self::EXCEPT as $pattern) {
            if (preg_match($pattern, $request->path())) {
                return $next($request);
            }
        }

        $hash = self::configuredHash();
        if (!$hash) {
            return $next($request);
        }

        $given = (string) $request->header('X-Delete-Password', '');
        if ($given !== '' && Hash::check($given, $hash)) {
            return $next($request);
        }

        return response()->json([
            'success'                  => false,
            'delete_password_required' => true,
            'message'                  => $given === '' ? 'Ingrese la clave de eliminación.' : 'Clave de eliminación incorrecta.',
        ], 403);
    }

    private function isDeletion($request): bool
    {
        if ($request->isMethod('DELETE')) {
            return true;
        }
        foreach (self::ALSO as $pattern) {
            if (preg_match($pattern, $request->path())) {
                return true;
            }
        }
        return false;
    }

    /** Hash de la clave del tenant actual, o null si no hay (o no es un tenant). */
    public static function configuredHash(): ?string
    {
        try {
            if (!app(\Hyn\Tenancy\Environment::class)->tenant()) {
                return null;
            }
            $hash = DB::connection('tenant')->table('configurations')->value('delete_password');
            return $hash ?: null;
        } catch (\Throwable $e) {
            return null; // columna aún no creada en este tenant, etc.
        }
    }
}
