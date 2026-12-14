<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/**
 * Anulaciones de cobros de una caja cerrada que llegaron sin ninguna caja
 * abierta (bajas que SUNAT confirma fuera de horario).
 *
 * Antes se anulaban dentro de la caja cerrada y su arqueo firmado dejaba de
 * cuadrar. Ahora esperan aqui y se reflejan en la siguiente caja del cajero.
 */
class TenantCreateCashPendingAdjustmentsTable extends Migration
{
    public function up()
    {
        if (Schema::hasTable('cash_pending_adjustments')) {
            return;
        }

        Schema::create('cash_pending_adjustments', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('cash_movement_id')->unique();
            $table->unsignedInteger('user_id')->nullable()->index();
            // true: el pago debe quedar anulado; false: reactivado.
            $table->boolean('voided');
            $table->string('reason')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('cash_pending_adjustments');
    }
}
