<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class AddVendeyaModuleLevel extends Migration
{
    public function up()
    {
        $levels = DB::connection('system')->table('module_levels');

        if ($levels->where('value', 'vendeya')->exists()) {
            return;
        }

        $moduleId = DB::connection('system')->table('module_levels')
            ->where('value', 'pos_garage')
            ->value('module_id');

        if (!$moduleId) {
            $moduleId = DB::connection('system')->table('modules')
                ->where('value', 'documents')
                ->value('id') ?: 1;
        }

        DB::connection('system')->table('module_levels')->insert([
            'value' => 'vendeya',
            'description' => 'Vendeya',
            'module_id' => $moduleId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down()
    {
        DB::connection('system')->table('module_levels')
            ->where('value', 'vendeya')
            ->delete();
    }
}
