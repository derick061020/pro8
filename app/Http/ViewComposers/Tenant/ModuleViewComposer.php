<?php

namespace App\Http\ViewComposers\Tenant;

use App\Models\System\Configuration;
use App\Models\Tenant\Configuration as TenantConfiguration;
use App\Models\Tenant\Module;
use Modules\LevelAccess\Models\ModuleLevel;
use App\Support\CollapsibleModules;
use App\Support\RequestMemo;

class ModuleViewComposer
{
    public function compose($view)
    {
        $user = auth()->user();
        if (is_null($user)) {
            return redirect()->route('login');
        }

        // Se compone en header y sidebar (y otras vistas) por request: una vez por usuario.
        $modules = RequestMemo::remember('vc_modules.' . $user->id, fn () => $this->visibleModuleValues($user));
        $module_levels = RequestMemo::remember('vc_modules_levels.' . $user->id, fn () => $user->levels()->pluck('value')->toArray());
        /*
        $systemConfig = Configuration::select('use_login_global')->first();
        */
        $systemConfig = RequestMemo::remember('vc_system_use_login_global', fn () => Configuration::getDataModuleViewComposer());

        /*if(count($modules) > 0 && count($module_levels)) {
            $view->vc_modules = $modules;
            $view->vc_modules_levels = $module_levels;
        } else {
            $view->vc_modules = Module::all()->pluck('value')->toArray();
            $view->vc_modules_levels = ModuleLevel::all()->pluck('value')->toArray();
        }*/
        // Sin permisos asignados: no mostrar todos los módulos (evita menús de más en multi-usuario).
        $view->vc_modules = $modules;
        $view->vc_modules_levels = $module_levels;
        $view->vc_configuration = RequestMemo::remember('vc_configuration', fn () => TenantConfiguration::first());

        $view->useLoginGlobal = $systemConfig->use_login_global;

    }

    /**
     * Un módulo con submódulos y ninguno asignado no se muestra: el menú quedaría vacío.
     *
     * @param  \App\Models\Tenant\User  $user
     * @return array<int, string>
     */
    private function visibleModuleValues($user): array
    {
        $assigned = $user->modules()->get(['modules.id', 'modules.value']);

        if ($assigned->isEmpty()) {
            return [];
        }

        $idsWithLevels = ModuleLevel::query()
            ->whereIn('module_id', $assigned->pluck('id'))
            ->distinct()
            ->pluck('module_id')
            ->map(function ($id) {
                return (int) $id;
            });

        $idsWithAssignedLevel = $user->levels()
            ->whereIn('module_levels.module_id', $idsWithLevels)
            ->distinct()
            ->pluck('module_levels.module_id')
            ->map(function ($id) {
                return (int) $id;
            });

        return $assigned
            ->filter(function ($module) use ($idsWithLevels, $idsWithAssignedLevel) {
                $moduleId = (int) $module->id;

                if (!$idsWithLevels->contains($moduleId)) {
                    return true;
                }

                if (!in_array($module->value, CollapsibleModules::VALUES, true)) {
                    return true;
                }

                return $idsWithAssignedLevel->contains($moduleId);
            })
            ->pluck('value')
            ->values()
            ->all();
    }
}
