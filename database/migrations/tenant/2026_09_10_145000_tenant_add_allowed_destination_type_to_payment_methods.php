<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tipo de cuenta al que puede ir un medio de pago.
 *
 * Una transferencia siempre llega a una cuenta bancaria: ofrecerle billeteras y
 * pasarelas solo invita a equivocarse. Nulo significa cualquiera, que es lo que
 * corresponde a una tarjeta (puede liquidarse por varias pasarelas).
 */
class TenantAddAllowedDestinationTypeToPaymentMethods extends Migration
{
    public function up()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->enum('allowed_destination_type', ['bank', 'wallet', 'gateway'])
                  ->nullable()
                  ->after('default_destination_id');
        });
    }

    public function down()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->dropColumn('allowed_destination_type');
        });
    }
}
