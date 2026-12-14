<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Destino de cada movimiento.
 *
 * El libro solo registraba lo que tenia destino caja, asi que en cuanto un
 * cobro con tarjeta pasa a su pasarela (que es donde debe ir) desapareceria del
 * reporte del turno. Pero ese cobro si es venta del turno: el cajero necesita
 * verlo aunque el dinero no este en el cajon.
 *
 * Guardar el destino permite ademas agrupar por donde se cuadra: Niubiz con su
 * liquidacion, Yape con su app, el banco con su estado de cuenta.
 */
class TenantAddDestinationToCashMovements extends Migration
{
    public function up()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->string('destination_type', 120)->nullable()->after('nature');
            $table->unsignedInteger('destination_id')->nullable()->after('destination_type');
            // Denormalizado: el reporte se imprime con una sola consulta y el
            // movimiento sigue siendo legible aunque la cuenta se renombre.
            $table->string('destination_name', 120)->nullable()->after('destination_id');
            $table->string('destination_kind', 12)->nullable()->after('destination_name');

            $table->index(['cash_id', 'destination_type', 'destination_id'], 'cash_movements_destination_index');
        });
    }

    public function down()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->dropIndex('cash_movements_destination_index');
            $table->dropColumn(['destination_type', 'destination_id', 'destination_name', 'destination_kind']);
        });
    }
}
