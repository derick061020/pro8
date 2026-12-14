<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddFaviconToSystemConfigurationsTable extends Migration
{
    public function up()
    {
        if (! Schema::hasColumn('configurations', 'favicon')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->string('favicon')->nullable()->after('login');
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('configurations', 'favicon')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn('favicon');
            });
        }
    }
}
