<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Marca los cobros de comprobantes que no se emitieron en esta caja.
 *
 * Sin esto, en el reporte no hay forma de distinguir lo vendido y cobrado hoy
 * de lo cobrado hoy por una venta de otro dia u otro cajero: ambas cosas se
 * mezclan en el mismo total y el cliente no sabe cuanto vendio realmente.
 */
class TenantAddPriorCollectionToCashMovements extends Migration
{
    public function up()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->boolean('is_prior_collection')->default(false)->after('concept');
            $table->unsignedInteger('origin_cash_id')->nullable()->after('is_prior_collection');
        });
    }

    public function down()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->dropColumn(['is_prior_collection', 'origin_cash_id']);
        });
    }
}
