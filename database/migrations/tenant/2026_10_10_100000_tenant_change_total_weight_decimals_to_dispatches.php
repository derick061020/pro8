<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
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
        if (Schema::hasTable('dispatches') && Schema::hasColumn('dispatches', 'total_weight')) {
            Schema::table('dispatches', function (Blueprint $table) {
                $table->decimal('total_weight', 12, 3)->change();
            });
        }

        if (Schema::hasTable('order_forms') && Schema::hasColumn('order_forms', 'total_weight')) {
            Schema::table('order_forms', function (Blueprint $table) {
                $table->decimal('total_weight', 12, 3)->change();
            });
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (Schema::hasTable('dispatches') && Schema::hasColumn('dispatches', 'total_weight')) {
            Schema::table('dispatches', function (Blueprint $table) {
                $table->decimal('total_weight', 10, 2)->change();
            });
        }

        if (Schema::hasTable('order_forms') && Schema::hasColumn('order_forms', 'total_weight')) {
            Schema::table('order_forms', function (Blueprint $table) {
                $table->decimal('total_weight', 10, 2)->change();
            });
        }
    }
};
