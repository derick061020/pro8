<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        $moduleId = DB::table('modules')->where('value', 'configuration')->value('id');

        if (!$moduleId) {
            return;
        }

        $level = DB::table('module_levels')->where('value', 'configuration_global')->first();

        if (!$level) {
            $levelId = DB::table('module_levels')->insertGetId([
                'value' => 'configuration_global',
                'description' => 'Configuraciones globales',
                'module_id' => $moduleId,
                'route_name' => 'tenant.general_configuration.index',
                'route_path' => '/list-settings',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $levelId = $level->id;
        }

        $userIds = DB::table('module_user')
            ->where('module_id', $moduleId)
            ->pluck('user_id');

        foreach ($userIds as $userId) {
            $assigned = DB::table('module_level_user')
                ->where('module_level_id', $levelId)
                ->where('user_id', $userId)
                ->exists();

            if (!$assigned) {
                DB::table('module_level_user')->insert([
                    'module_level_id' => $levelId,
                    'user_id' => $userId,
                ]);
            }
        }
    }

    public function down()
    {
        $level = DB::table('module_levels')->where('value', 'configuration_global')->first();

        if (!$level) {
            return;
        }

        DB::table('module_level_user')->where('module_level_id', $level->id)->delete();
        DB::table('module_levels')->where('id', $level->id)->delete();
    }
};
