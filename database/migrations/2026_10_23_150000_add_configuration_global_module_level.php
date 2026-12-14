<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class AddConfigurationGlobalModuleLevel extends Migration
{
    public function up()
    {
        $levels = DB::connection('system')->table('module_levels');

        if ($levels->where('value', 'configuration_global')->exists()) {
            return;
        }

        $moduleId = DB::connection('system')->table('modules')
            ->where('value', 'configuration')
            ->value('id');

        if (!$moduleId) {
            return;
        }

        DB::connection('system')->table('module_levels')->insert([
            'value' => 'configuration_global',
            'description' => 'Configuraciones globales',
            'module_id' => $moduleId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down()
    {
        DB::connection('system')->table('module_levels')
            ->where('value', 'configuration_global')
            ->delete();
    }
}
