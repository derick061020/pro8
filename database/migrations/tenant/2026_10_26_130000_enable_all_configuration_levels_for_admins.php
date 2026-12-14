<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class EnableAllConfigurationLevelsForAdmins extends Migration
{
    private const LEVELS = [
        'configuration_company',
        'configuration_advance',
        'configuration_visual',
        'configuration_general',
        'configuration_sunat',
        'configuration_income_expenses',
        'configuration_pdf_templates',
        'configuration_commissions',
    ];

    public function up()
    {
        $module = DB::table('modules')->where('value', 'configuration')->first();

        if (!$module) {
            return;
        }

        $levelIds = DB::table('module_levels')
            ->where('module_id', $module->id)
            ->whereIn('value', self::LEVELS)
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
        // No se revocan permisos durante rollback: no es posible distinguir los
        // permisos que ya existían de los concedidos por esta migración.
    }
}
