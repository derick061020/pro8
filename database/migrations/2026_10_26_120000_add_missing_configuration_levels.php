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

        foreach (self::LEVELS as $value => $description) {
            DB::table('module_levels')->updateOrInsert(
                ['module_id' => $module->id, 'value' => $value],
                ['description' => $description]
            );
        }
    }

    public function down()
    {
        $moduleId = DB::table('modules')->where('value', 'configuration')->value('id');

        if ($moduleId) {
            DB::table('module_levels')
                ->where('module_id', $moduleId)
                ->whereIn('value', array_keys(self::LEVELS))
                ->delete();
        }
    }
}
