<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class AddMissingConfigurationLevels extends Migration
{
    private const LEVELS = [
        'configuration_general' => 'General',
        'configuration_sunat' => 'SUNAT',
        'configuration_income_expenses' => 'Ingresos/Egresos',
        'configuration_pdf_templates' => 'Plantillas PDF',
        'configuration_commissions' => 'Comisiones',
    ];

    public function up()
    {
        $module = DB::table('modules')->where('value', 'configuration')->first();

        if (!$module) {
            return;
        }

        $adminId = DB::table('users')->orderBy('id')->value('id');

        foreach (self::LEVELS as $value => $description) {
            DB::table('module_levels')->updateOrInsert(
                ['module_id' => $module->id, 'value' => $value],
                ['description' => $description]
            );

            if ($adminId) {
                $levelId = DB::table('module_levels')
                    ->where('module_id', $module->id)
                    ->where('value', $value)
                    ->value('id');

                DB::table('module_level_user')->updateOrInsert(
                    ['module_level_id' => $levelId, 'user_id' => $adminId]
                );
            }
        }
    }

    public function down()
    {
        $moduleId = DB::table('modules')->where('value', 'configuration')->value('id');

        if (!$moduleId) {
            return;
        }

        $levelIds = DB::table('module_levels')
            ->where('module_id', $moduleId)
            ->whereIn('value', array_keys(self::LEVELS))
            ->pluck('id');

        DB::table('module_level_user')->whereIn('module_level_id', $levelIds)->delete();
        DB::table('module_levels')
            ->where('module_id', $moduleId)
            ->whereIn('value', array_keys(self::LEVELS))
            ->delete();
    }
}
