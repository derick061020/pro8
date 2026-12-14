<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Logotipo del metodo de pago.
 *
 * Un desplegable de texto obliga a leer; con la marca delante el cajero
 * reconoce "Yape" o "Visa" de un vistazo y se equivoca menos al elegir.
 */
class TenantAddLogoToPaymentMethods extends Migration
{
    public function up()
    {
        Schema::connection('tenant')->table('payment_method_types', function (Blueprint $table) {
            $table->string('logo')->nullable()->after('description');
        });
    }

    public function down()
    {
        Schema::connection('tenant')->table('payment_method_types', function (Blueprint $table) {
            $table->dropColumn('logo');
        });
    }
}
