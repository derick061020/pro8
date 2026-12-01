<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Middleware\RequireDeletePassword;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/** Configuración → Seguridad: activar, cambiar o quitar la clave de eliminación. */
class DeletePasswordController extends Controller
{
    public function status()
    {
        return [
            'enabled'  => (bool) RequireDeletePassword::configuredHash(),
            'is_admin' => auth()->user()->type === 'admin',
        ];
    }

    public function store(Request $request)
    {
        if (auth()->user()->type !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede cambiar la clave de eliminación.'], 403);
        }

        $request->validate([
            'user_password' => 'required|string',
            'password'      => 'nullable|string|min:4|max:50',
        ]);

        // Confirmar con la contraseña de inicio de sesión del administrador.
        if (!Hash::check($request->user_password, auth()->user()->password)) {
            return ['success' => false, 'message' => 'Su contraseña de usuario es incorrecta.'];
        }

        $password = (string) $request->input('password', '');
        DB::connection('tenant')->table('configurations')->update([
            'delete_password' => $password === '' ? null : Hash::make($password),
        ]);

        return [
            'success' => true,
            'message' => $password === '' ? 'Clave de eliminación desactivada.' : 'Clave de eliminación guardada.',
        ];
    }
}
