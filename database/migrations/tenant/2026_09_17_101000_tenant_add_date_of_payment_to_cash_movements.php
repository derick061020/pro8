<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/**
 * Fecha de pago declarada en el movimiento.
 *
 * occurred_at es el instante en que se registró; date_of_payment es la fecha
 * que el usuario escribió en el pago. Casi siempre coinciden, y cuando no, el
 * reporte tiene que poder mostrar las dos. Los movimientos anteriores quedan en
 * nulo y el reporte usa la fecha de registro.
 */
class TenantAddDateOfPaymentToCashMovements extends Migration
{
    public function up()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->date('date_of_payment')->nullable()->after('occurred_at');
        });
    }

    public function down()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->dropColumn('date_of_payment');
        });
    }
}
