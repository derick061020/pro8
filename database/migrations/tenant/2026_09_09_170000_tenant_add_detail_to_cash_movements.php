<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Datos del comprobante dentro del propio movimiento.
 *
 * Sin esto, imprimir el detalle de una caja obliga a recorrer el pago, su
 * comprobante, su cliente y su tipo de documento fila por fila, que es lo que
 * hacen hoy los reportes. Con esto, el libro se imprime con una sola consulta y
 * el movimiento sigue siendo legible aunque el comprobante cambie despues.
 */
class TenantAddDetailToCashMovements extends Migration
{
    public function up()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->string('document_type_description', 60)->nullable()->after('description');
            $table->string('counterparty_name', 160)->nullable()->after('document_type_description');
            $table->string('counterparty_number', 20)->nullable()->after('counterparty_name');

            // Fecha del comprobante, distinta del instante en que el dinero
            // entro a la caja: una cobranza es de hoy sobre una factura de ayer.
            $table->date('date_of_issue')->nullable()->after('counterparty_number');
        });
    }

    public function down()
    {
        Schema::table('cash_movements', function (Blueprint $table) {
            $table->dropColumn(['document_type_description', 'counterparty_name', 'counterparty_number', 'date_of_issue']);
        });
    }
}
