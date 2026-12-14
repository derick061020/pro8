<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class AddEnableGlobalDiscountAllTenantsToSystemConfigurations extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        if (!Schema::hasColumn('configurations', 'enable_global_discount_all_tenants')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->boolean('enable_global_discount_all_tenants')->default(false);
            });

            DB::table('configurations')->update([
                'enable_global_discount_all_tenants' => (bool) config('tenant.enabled_discount_global'),
            ]);
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (Schema::hasColumn('configurations', 'enable_global_discount_all_tenants')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn('enable_global_discount_all_tenants');
            });
        }
    }
}
