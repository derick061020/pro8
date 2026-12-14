<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        $financeId = DB::connection('tenant')->table('modules')->where('value', 'finance')->value('id');

        if ($financeId) {
            DB::connection('tenant')->table('module_levels')
                ->where('value', 'purchases_expenses')
                ->update(['module_id' => $financeId]);
        }

        DB::connection('tenant')->table('module_levels')
            ->where('value', 'finances_incomes')
            ->update(['description' => 'Ingresos diversos']);
    }

    public function down()
    {
        $purchaseId = DB::connection('tenant')->table('modules')->where('value', 'purchases')->value('id');

        if ($purchaseId) {
            DB::connection('tenant')->table('module_levels')
                ->where('value', 'purchases_expenses')
                ->update(['module_id' => $purchaseId]);
        }

        DB::connection('tenant')->table('module_levels')
            ->where('value', 'finances_incomes')
            ->update(['description' => 'Ingresos']);
    }
};
