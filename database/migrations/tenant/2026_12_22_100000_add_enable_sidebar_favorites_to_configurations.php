<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('configurations', 'enable_sidebar_favorites')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->boolean('enable_sidebar_favorites')->default(true);
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('configurations', 'enable_sidebar_favorites')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn('enable_sidebar_favorites');
            });
        }
    }
};
