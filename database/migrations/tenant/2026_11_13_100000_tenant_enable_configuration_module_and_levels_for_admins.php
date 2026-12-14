<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Activa por defecto el módulo Configuración y todos sus niveles internos
 * (Empresa, Avanzado, Visual, General, SUNAT, Ingresos/Egresos, Plantillas PDF,
 * Comisiones, Configuración global, etc.).
 *
 * No toca otros módulos del árbol (configuration_menu, establishments, apps, etc.).
 */
return new class extends Migration
{
    public function up()
    {
        $module = DB::table('modules')->where('value', 'configuration')->first();

        if (!$module) {
            return;
        }

        $levelIds = DB::table('module_levels')
            ->where('module_id', $module->id)
            ->pluck('id');

        $adminIds = DB::table('users')->where('type', 'admin')->pluck('id');

        foreach ($adminIds as $adminId) {
            DB::table('module_user')->updateOrInsert([
                'module_id' => $module->id,
                'user_id' => $adminId,
            ]);

            foreach ($levelIds as $levelId) {
                DB::table('module_level_user')->updateOrInsert([
                    'module_level_id' => $levelId,
                    'user_id' => $adminId,
                ]);
            }
        }
    }

    public function down()
    {
        // No se revocan permisos: no se puede distinguir lo que ya existía.
    }
};
