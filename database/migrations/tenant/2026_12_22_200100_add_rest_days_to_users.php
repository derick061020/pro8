<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Días de descanso del personal (Usuarios → Datos personales). Ese día no se le
 * envía el aviso de limpieza por WhatsApp. JSON con los días ISO: [1..7] (1 = lunes).
 */
return new class extends Migration
{
    public function up()
    {
        if (Schema::hasTable('users') && !Schema::hasColumn('users', 'rest_days')) {
            Schema::table('users', function (Blueprint $table) {
                $table->json('rest_days')->nullable();
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('users', 'rest_days')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('rest_days');
            });
        }
    }
};
