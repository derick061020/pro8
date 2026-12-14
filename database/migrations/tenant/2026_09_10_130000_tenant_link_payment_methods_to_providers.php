<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Enlaza el metodo de pago con su proveedor.
 *
 * Al cobrar con Yape se ofrecian todos los destinos que no fueran caja: la
 * cuenta del banco, Izipay y cualquier otra billetera. Pero un cobro por Yape
 * solo puede terminar en el Yape del negocio. Con el enlace, el destino queda
 * determinado y, si hay uno solo, se elige solo.
 *
 * Se enlaza unicamente por coincidencia exacta del nombre: metodo "Yape" con
 * proveedor "Yape". Los metodos genericos ("Tarjeta de credito") se quedan sin
 * proveedor a proposito, porque una misma tarjeta puede liquidarse por Niubiz o
 * por Izipay y ahi el usuario si tiene que elegir.
 */
class TenantLinkPaymentMethodsToProviders extends Migration
{
    public function up()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->unsignedInteger('payment_provider_id')->nullable()->after('settlement_channel');
            $table->foreign('payment_provider_id')->references('id')->on('payment_providers')->onDelete('set null');
        });

        $connection = DB::connection('tenant');

        $providers = $connection->table('payment_providers')
            ->get()
            ->keyBy(fn ($provider) => mb_strtolower($provider->description));

        foreach ($connection->table('payment_method_types')->get() as $method) {
            $provider = $providers[mb_strtolower(trim((string) $method->description))] ?? null;

            if (!$provider) {
                continue;
            }

            $connection->table('payment_method_types')
                ->where('id', $method->id)
                ->update([
                    'payment_provider_id' => $provider->id,
                    // El canal lo manda el proveedor: Yape es billetera, venga
                    // como venga escrito el metodo.
                    'settlement_channel' => $provider->type === 'wallet' ? 'wallet' : 'card',
                ]);
        }
    }

    public function down()
    {
        Schema::table('payment_method_types', function (Blueprint $table) {
            $table->dropForeign(['payment_provider_id']);
            $table->dropColumn('payment_provider_id');
        });
    }
}
