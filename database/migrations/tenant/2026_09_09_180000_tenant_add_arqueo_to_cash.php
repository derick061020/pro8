<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Arqueo de caja: el efectivo que el cajero cuenta al cerrar.
 *
 * Sin esto el "saldo final" es un numero calculado que nadie contrasta, y un
 * faltante de caja es indetectable: el sistema no puede distinguir un error de
 * calculo de un billete que no esta.
 */
class TenantAddArqueoToCash extends Migration
{
    public function up()
    {
        Schema::table('cash', function (Blueprint $table) {
            // Nulo = se cerro sin arqueo. Se distingue de "conto y dio cero".
            $table->decimal('counted_amount', 12, 4)->nullable()->after('final_balance');

            // Contado - teorico. Positivo sobrante, negativo faltante.
            $table->decimal('difference', 12, 4)->nullable()->after('counted_amount');

            $table->string('closing_notes', 255)->nullable()->after('closed_at');
        });
    }

    public function down()
    {
        Schema::table('cash', function (Blueprint $table) {
            $table->dropColumn(['counted_amount', 'difference', 'closing_notes']);
        });
    }
}
