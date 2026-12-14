<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Trámite documentario: guarda si el plazo de cada etapa se calcula en días
 * hábiles (1, por defecto) o en días calendario (0).
 */
return new class extends Migration
{
    public function up()
    {
        if (Schema::hasTable('documentary_guides_number') && !Schema::hasColumn('documentary_guides_number', 'by_day')) {
            Schema::table('documentary_guides_number', function (Blueprint $table) {
                $table->boolean('by_day')->default(1)->after('total_day')->comment('1: días hábiles, 0: días calendario');
            });
        }
    }

    public function down()
    {
        if (Schema::hasTable('documentary_guides_number') && Schema::hasColumn('documentary_guides_number', 'by_day')) {
            Schema::table('documentary_guides_number', function (Blueprint $table) {
                $table->dropColumn('by_day');
            });
        }
    }
};
