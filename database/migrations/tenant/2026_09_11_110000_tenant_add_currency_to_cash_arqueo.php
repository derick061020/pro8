<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Arqueo por moneda y tipo de cambio del dia del cobro.
 *
 * El efectivo teorico sumaba el equivalente en soles de todo el efectivo: cien
 * dolares en el cajon aparecian como S/ 375, una cifra que ningun cajero puede
 * contar. Los billetes se cuentan en su moneda, asi que el saldo inicial, el
 * conteo y la diferencia en dolares van en columnas propias.
 *
 * El libro guarda ademas el tipo de cambio del comprobante junto al del dia del
 * cobro, para mostrar la diferencia de cambio de una cobranza en dolares. En los
 * movimientos existentes ambos son el mismo: su valor en soles no se recalcula,
 * para no cambiar reportes que el cliente ya imprimio.
 */
class TenantAddCurrencyToCashArqueo extends Migration
{
    public function up()
    {
        Schema::connection('tenant')->table('cash', function (Blueprint $table) {
            $table->decimal('beginning_balance_usd', 12, 2)->default(0)->after('beginning_balance');
            $table->decimal('counted_amount_usd', 12, 2)->nullable()->after('counted_amount');
            $table->decimal('difference_usd', 12, 2)->nullable()->after('difference');
        });

        Schema::connection('tenant')->table('cash_movements', function (Blueprint $table) {
            $table->decimal('document_exchange_rate', 12, 6)->nullable()->after('exchange_rate');
        });

        DB::connection('tenant')->table('cash_movements')
            ->whereNull('document_exchange_rate')
            ->update(['document_exchange_rate' => DB::raw('exchange_rate')]);
    }

    public function down()
    {
        Schema::connection('tenant')->table('cash_movements', function (Blueprint $table) {
            $table->dropColumn('document_exchange_rate');
        });

        Schema::connection('tenant')->table('cash', function (Blueprint $table) {
            $table->dropColumn(['beginning_balance_usd', 'counted_amount_usd', 'difference_usd']);
        });
    }
}
