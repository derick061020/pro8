<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Clave de eliminación: si se configura, cualquier eliminación del sistema la
 * pide (ver App\Http\Middleware\RequireDeletePassword). Se guarda con hash.
 */
return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('configurations', 'delete_password')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->string('delete_password')->nullable();
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('configurations', 'delete_password')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn('delete_password');
            });
        }
    }
};
