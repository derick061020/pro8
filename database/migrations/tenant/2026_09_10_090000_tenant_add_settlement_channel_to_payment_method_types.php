<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Canal de liquidacion: donde se va a cuadrar ese dinero.
 *
 * destination_scope solo distinguia caja de banco, y estaba fijado a mano para
 * los once metodos estandar: cualquier metodo que creara el tenant (Plin, por
 * ejemplo) quedaba sin clasificar y podia apuntar a donde fuera.
 *
 * Ademas, meter Yape, Plin y las tarjetas en el mismo saco que una
 * transferencia impide cuadrar: cada uno se contrasta contra un sitio distinto.
 *
 *   cash    el cajon                      -> se cuenta
 *   bank    estado de cuenta bancario     -> transferencias y depositos
 *   wallet  la app de la billetera        -> Yape, Plin, Tunki...
 *   card    liquidacion del operador      -> Niubiz, Izipay (neta de comision)
 *   other   cualquier otro
 */
class TenantAddSettlementChannelToPaymentMethodTypes extends Migration
{
    /** Canal por id del catalogo estandar. */
    private const BY_ID = [
        '01' => 'cash',   // Efectivo
        '02' => 'card',   // Tarjeta de credito
        '03' => 'card',   // Tarjeta de debito
        '04' => 'bank',   // Transferencia
        '06' => 'card',   // Tarjeta credito visa
        '11' => 'wallet', // Yape
    ];

    /** Palabras que identifican el canal cuando el metodo lo creo el tenant. */
    private const BY_NAME = [
        'wallet' => ['yape', 'plin', 'tunki', 'bim', 'agora', 'ágora', 'ligo', 'lukita', 'billetera', 'wallet', 'mercado pago'],
        'card' => ['tarjeta', 'visa', 'mastercard', 'pos ', 'niubiz', 'izipay', 'american express'],
        'bank' => ['transferencia', 'deposito', 'depósito', 'banco', 'cheque', 'abono', 'interbank', 'bcp', 'bbva'],
        'cash' => ['efectivo', 'contado contra'],
    ];

    public function up()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->enum('settlement_channel', ['cash', 'bank', 'wallet', 'card', 'other'])
                  ->default('other')
                  ->after('is_cash');
        });

        $connection = DB::connection('tenant');

        foreach ($connection->table('payment_method_types')->get() as $method) {
            $connection->table('payment_method_types')
                ->where('id', $method->id)
                ->update(['settlement_channel' => $this->resolveChannel($method)]);
        }

        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->dropColumn('destination_scope');
        });
    }

    /**
     * @param  object $method
     * @return string
     */
    private function resolveChannel($method)
    {
        // Las condiciones de pago no liquidan en ningun lado.
        if (!$method->is_payment_medium) {
            return 'other';
        }

        if (isset(self::BY_ID[$method->id])) {
            return self::BY_ID[$method->id];
        }

        $description = mb_strtolower((string) $method->description);

        foreach (self::BY_NAME as $channel => $words) {
            foreach ($words as $word) {
                if (mb_strpos($description, $word) !== false) {
                    return $channel;
                }
            }
        }

        // Se respeta lo que hubiera quedado del campo anterior.
        if (in_array($method->destination_scope ?? null, ['cash', 'bank'], true)) {
            return $method->destination_scope;
        }

        return 'other';
    }

    public function down()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->enum('destination_scope', ['cash', 'bank', 'credit', 'any'])->default('any')->after('is_cash');
            $table->dropColumn('settlement_channel');
        });
    }
}
