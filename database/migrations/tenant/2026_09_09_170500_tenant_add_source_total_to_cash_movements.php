<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Total del comprobante que origino el movimiento, para poder mostrar
 * "pago 30 de un total de 100" sin volver a consultar el comprobante.
 */
class TenantAddSourceTotalToCashMovements extends Migration
{
    public function up()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->decimal('source_total', 14, 4)->nullable()->after('date_of_issue');
        });
    }

    public function down()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->dropColumn('source_total');
        });
    }
}
