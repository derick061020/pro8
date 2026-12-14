<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\Tenant\BankAccount;

/**
 * Que sabe hacer cada destino: recibir cobros, permitir pagos, o ambos.
 *
 * Hasta ahora toda cuenta servia para todo, y eso no es cierto en ninguno de
 * los dos extremos: una pasarela cobra pero no paga -no le pagas a un proveedor
 * desde Izipay-, y la tarjeta de la empresa paga pero no cobra.
 *
 * Se siembra segun el tipo y queda editable: hay negocios que si pagan desde el
 * saldo de su billetera.
 */
class TenantAddUsesToBankAccounts extends Migration
{
    public function up()
    {
        Schema::connection('tenant')->table('bank_accounts', function (Blueprint $table) {
            $table->boolean('receives_income')->default(true)->after('type');
            $table->boolean('allows_payments')->default(true)->after('receives_income');
        });

        // El enum de tipo tiene que admitir la tarjeta de la empresa.
        DB::connection('tenant')->statement(
            "ALTER TABLE bank_accounts MODIFY COLUMN type ENUM('bank','gateway','wallet','card') NOT NULL DEFAULT 'bank'"
        );

        foreach (BankAccount::TYPE_DEFAULT_USES as $type => [$receives, $pays]) {
            DB::connection('tenant')->table('bank_accounts')
                ->where('type', $type)
                ->update(['receives_income' => $receives, 'allows_payments' => $pays]);
        }
    }

    public function down()
    {
        DB::connection('tenant')->table('bank_accounts')->where('type', 'card')->delete();

        DB::connection('tenant')->statement(
            "ALTER TABLE bank_accounts MODIFY COLUMN type ENUM('bank','gateway','wallet') NOT NULL DEFAULT 'bank'"
        );

        Schema::connection('tenant')->table('bank_accounts', function (Blueprint $table) {
            $table->dropColumn(['receives_income', 'allows_payments']);
        });
    }
}
