<?php

namespace Modules\MultiUser\Services;

use App\Models\Tenant\User;
use Illuminate\Support\Facades\DB;

class MultiUserPermissionSync
{
    /**
     * El usuario espejo (is_multi_user) debe ver los módulos del plan de la
     * empresa destino (admin id=1), no los de la empresa origen.
     */
    public static function syncFromTenantAdmin(User $user): void
    {
        $admin = User::whereFilterWithOutRelations()->find(1);

        if (!$admin) {
            return;
        }

        self::syncByValues(
            $user,
            $admin->modules()->pluck('value')->toArray(),
            $admin->levels()->pluck('value')->toArray()
        );
    }

    /**
     * En cada login solo se recortan los módulos/niveles que el admin (plan de la
     * empresa destino) ya no tiene; no se agregan los que se quitaron a mano desde
     * Usuarios > Permisos, para respetar la configuración hecha por el cliente.
     */
    public static function restrictToTenantAdmin(User $user): void
    {
        $admin = User::whereFilterWithOutRelations()->find(1);

        if (!$admin) {
            return;
        }

        $adminModuleValues = $admin->modules()->pluck('value')->toArray();
        $adminLevelValues = $admin->levels()->pluck('value')->toArray();

        if (empty($adminModuleValues) && empty($adminLevelValues)) {
            return;
        }

        $moduleIds = $user->modules()->whereNotIn('modules.value', $adminModuleValues)->pluck('modules.id')->toArray();
        $levelIds = $user->levels()->whereNotIn('module_levels.value', $adminLevelValues)->pluck('module_levels.id')->toArray();

        // ids explícitos: detach() sin ids borraría todos los permisos del usuario
        if (!empty($moduleIds)) {
            $user->modules()->detach($moduleIds);
        }

        if (!empty($levelIds)) {
            $user->levels()->detach($levelIds);
        }
    }

    public static function syncByValues(User $user, array $moduleValues, array $levelValues): void
    {
        $moduleIds = [];
        $levelIds = [];

        if (!empty($moduleValues)) {
            $moduleIds = DB::connection('tenant')
                ->table('modules')
                ->whereIn('value', $moduleValues)
                ->pluck('id')
                ->map(fn ($id) => (int) $id)
                ->toArray();
        }

        if (!empty($levelValues)) {
            $levelIds = DB::connection('tenant')
                ->table('module_levels')
                ->whereIn('value', $levelValues)
                ->pluck('id')
                ->map(fn ($id) => (int) $id)
                ->toArray();
        }

        if (empty($moduleIds) && empty($levelIds)) {
            return;
        }

        $user->setModuleAndLevelModule($moduleIds, $levelIds);
    }
}
