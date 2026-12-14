<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Tipo de cuenta de destino.
 *
 * Niubiz, Izipay, Culqi o Mercado Pago no son formas de pago: el cliente paga
 * con una tarjeta y la pasarela es por donde pasa ese cobro y donde queda el
 * dinero hasta que lo depositan. Modelarlas como metodo obligaba a crear un
 * metodo por combinacion (Visa-Niubiz, Visa-Izipay...) y aun asi no habia donde
 * anotar la comision ni el desfase.
 *
 *   bank     cuenta bancaria real     -> se cuadra con el estado de cuenta
 *   gateway  pasarela / operador      -> se cuadra con su liquidacion
 *   wallet   billetera digital        -> se cuadra con su aplicacion
 */
class TenantAddTypeToBankAccounts extends Migration
{
    /** Palabras que identifican el tipo de una cuenta ya existente. */
    private const BY_NAME = [
        'gateway' => ['niubiz', 'izipay', 'culqi', 'visanet', 'openpay', 'pagoefectivo', 'mercado pago', 'mercadopago', 'paypal', 'stripe'],
        'wallet' => ['yape', 'plin', 'tunki', 'bim', 'agora', 'ligo', 'lukita', 'billetera'],
    ];

    public function up()
    {
        Schema::table('bank_accounts', function (Blueprint $table) {
            $table->enum('type', ['bank', 'gateway', 'wallet'])->default('bank')->after('id');
        });

        // Una pasarela o una billetera no pertenecen a ningun banco.
        DB::connection('tenant')->statement('ALTER TABLE bank_accounts MODIFY bank_id INT UNSIGNED NULL');

        $connection = DB::connection('tenant');

        foreach ($connection->table('bank_accounts')->get() as $account) {
            $name = mb_strtolower(trim((string) $account->description));

            foreach (self::BY_NAME as $type => $words) {
                foreach ($words as $word) {
                    if (mb_strpos($name, $word) !== false) {
                        $connection->table('bank_accounts')->where('id', $account->id)->update(['type' => $type]);
                        break 2;
                    }
                }
            }
        }
    }

    public function down()
    {
        Schema::table('bank_accounts', function (Blueprint $table) {
            $table->dropColumn('type');
        });
    }
}
