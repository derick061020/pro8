<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Repara los tenants creados sin el permiso "Visual" (login visual).
 *
 * Desde que el nivel configuration_visual se ocultó del panel, el admin de un
 * cliente nuevo no lo recibía: la única fila era la que dejaba la migración de
 * 2021 con user_id = 0, porque corre antes de que exista el usuario.
 *
 * - Otorga configuration_visual a los admins con el módulo Configuración.
 * - Quita las filas con user_id = 0: no existe ese usuario y no dan acceso a nadie.
 */
return new class extends Migration
{
    public function up()
    {
        $module = DB::table('modules')->where('value', 'configuration')->first();

        if ($module) {
            $levelId = DB::table('module_levels')
                ->where('module_id', $module->id)
                ->where('value', 'configuration_visual')
                ->value('id');

            if ($levelId) {
                $adminIds = DB::table('users')
                    ->join('module_user', 'module_user.user_id', '=', 'users.id')
                    ->where('users.type', 'admin')
                    ->where('module_user.module_id', $module->id)
                    ->distinct()
                    ->pluck('users.id');

                foreach ($adminIds as $adminId) {
                    $exists = DB::table('module_level_user')
                        ->where('module_level_id', $levelId)
                        ->where('user_id', $adminId)
                        ->exists();

                    if (!$exists) {
                        DB::table('module_level_user')->insert([
                            'module_level_id' => $levelId,
                            'user_id' => $adminId,
                        ]);
                    }
                }
            }
        }

        if (!DB::table('users')->where('id', 0)->exists()) {
            DB::table('module_level_user')->where('user_id', 0)->delete();
            DB::table('module_user')->where('user_id', 0)->delete();
        }
    }

    public function down()
    {
        // No se revoca: no es posible distinguir los permisos que ya existían.
    }
};
