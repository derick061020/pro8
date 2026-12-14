<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Deja la configuracion de cobros en dos conceptos.
 *
 * Habia tres capas para lo mismo: el metodo de pago "Yape", el proveedor "Yape"
 * y el destino "Mi Yape". La del medio no aportaba nada: existia para evitar
 * que se escribieran nombres a mano, pero de eso ya se encarga el catalogo
 * precargado de metodos.
 *
 *   Metodo de pago    como pago el cliente  -> ¿entra al cajon? + destino por defecto
 *   Destino de cobro  donde queda el dinero -> su tipo dice contra que se cuadra
 *
 * El canal de liquidacion sale del metodo: lo dice el destino. Si el dinero cae
 * en tu Yape, se cuadra con la app de Yape; el metodo no tiene que opinar.
 */
class TenantSimplifyPaymentConfiguration extends Migration
{
    public function up()
    {
        $connection = DB::connection('tenant');

        // 1. El logotipo pasa al destino: es ahi donde se ve a partir de ahora.
        Schema::table('bank_accounts', function (Blueprint $table) {
            $table->string('logo', 191)->nullable()->after('description');
        });

        if (Schema::connection('tenant')->hasTable('payment_providers')) {
            $connection->statement('
                UPDATE bank_accounts ba
                JOIN payment_providers pp ON pp.id = ba.payment_provider_id
                SET ba.logo = pp.logo
                WHERE pp.logo IS NOT NULL
            ');
        }

        // 2. El metodo guarda lo unico que necesita: si entra al cajon y, si
        //    corresponde, a que destino va por defecto.
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->boolean('goes_to_cash_drawer')->default(false)->after('is_cash');
            $table->unsignedInteger('default_destination_id')->nullable()->after('goes_to_cash_drawer');
            $table->foreign('default_destination_id')->references('id')->on('bank_accounts')->onDelete('set null');
        });

        $connection->table('payment_method_types')
            ->where('settlement_channel', 'cash')
            ->update(['goes_to_cash_drawer' => true]);

        // El destino por defecto se hereda del proveedor que tenia el metodo,
        // solo cuando hay una unica cuenta de ese proveedor: con dos no se puede
        // decidir por el usuario.
        foreach ($connection->table('payment_method_types')->whereNotNull('payment_provider_id')->get() as $method) {
            $accounts = $connection->table('bank_accounts')
                ->where('payment_provider_id', $method->payment_provider_id)
                ->pluck('id');

            if ($accounts->count() === 1) {
                $connection->table('payment_method_types')
                    ->where('id', $method->id)
                    ->update(['default_destination_id' => $accounts->first()]);
            }
        }

        // 3. Fuera la capa intermedia.
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->dropForeign(['payment_provider_id']);
            $table->dropColumn(['settlement_channel', 'payment_provider_id']);
        });

        Schema::table('bank_accounts', function (Blueprint $table) {
            $table->dropForeign(['payment_provider_id']);
            $table->dropColumn('payment_provider_id');
        });

        Schema::dropIfExists('payment_providers');
    }

    public function down()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->dropForeign(['default_destination_id']);
            $table->dropColumn(['goes_to_cash_drawer', 'default_destination_id']);
            $table->enum('settlement_channel', ['cash', 'bank', 'wallet', 'card', 'other'])->default('other');
        });

        Schema::table('bank_accounts', function (Blueprint $table) {
            $table->dropColumn('logo');
        });
    }
}
