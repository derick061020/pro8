<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Hotel: ingreso de madrugada (pedido de Junior, 2026-12-11). Si el huésped entra
 * entre "desde" y "hasta" (por defecto 00:00–04:59) la salida es ese mismo día a
 * la hora indicada (por defecto 11:00). Se edita en Configuración → Hotel.
 * JSON: {enabled, from, to, checkout}. Vacío = valores por defecto.
 */
return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('configurations', 'hotel_dawn_checkin')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->text('hotel_dawn_checkin')->nullable();
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('configurations', 'hotel_dawn_checkin')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn('hotel_dawn_checkin');
            });
        }
    }
};
