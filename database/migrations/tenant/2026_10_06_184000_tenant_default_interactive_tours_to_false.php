<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        if (!Schema::connection('tenant')->hasTable('configurations')) {
            return;
        }

        if (Schema::connection('tenant')->hasColumn('configurations', 'enable_interactive_tours')) {
            DB::connection('tenant')->statement(
                'ALTER TABLE configurations ALTER COLUMN enable_interactive_tours SET DEFAULT 0'
            );

            DB::connection('tenant')->table('configurations')
                ->update(['enable_interactive_tours' => false]);
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (!Schema::connection('tenant')->hasTable('configurations')) {
            return;
        }

        if (Schema::connection('tenant')->hasColumn('configurations', 'enable_interactive_tours')) {
            DB::connection('tenant')->statement(
                'ALTER TABLE configurations ALTER COLUMN enable_interactive_tours SET DEFAULT 1'
            );
        }
    }
};
