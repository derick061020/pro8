<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Catalogo de pasarelas y billeteras.
 *
 * Antes el usuario escribia el nombre a mano en la cuenta de destino, con lo
 * que aparecian cosas como "PLINNN" y no habia forma de saber que tipo de
 * destino era sin adivinarlo por el texto. Con un catalogo, el tipo viene dado
 * por el proveedor elegido y no hay nada que adivinar.
 *
 * Los bancos siguen en su propia tabla: se usan tambien en prestamos y
 * transferencias, y mezclarlos aqui haria que Niubiz apareciera como opcion de
 * un prestamo bancario.
 */
class TenantCreatePaymentProvidersTable extends Migration
{
    /** descripcion => tipo */
    private const PROVIDERS = [
        // Pasarelas
        'Niubiz' => 'gateway',
        'Izipay' => 'gateway',
        'Culqi' => 'gateway',
        'Mercado Pago' => 'gateway',
        'PagoEfectivo' => 'gateway',
        'Openpay' => 'gateway',
        'PayU' => 'gateway',
        'Vendemas' => 'gateway',
        // Billeteras
        'Yape' => 'wallet',
        'Plin' => 'wallet',
        'Tunki' => 'wallet',
        'Agora' => 'wallet',
        'Bim' => 'wallet',
        'Ligo' => 'wallet',
        'Lukita' => 'wallet',
    ];

    public function up()
    {
        Schema::create('payment_providers', function (Blueprint $table) {
            $table->increments('id');
            $table->enum('type', ['gateway', 'wallet']);
            $table->string('description', 60);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_default')->default(false); // del catalogo, no se borra
            $table->timestamps();

            $table->unique('description');
            $table->index(['type', 'is_active']);
        });

        $now = now();
        $rows = [];

        foreach (self::PROVIDERS as $description => $type) {
            $rows[] = [
                'type' => $type,
                'description' => $description,
                'is_active' => true,
                'is_default' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        DB::connection('tenant')->table('payment_providers')->insert($rows);

        Schema::table('bank_accounts', function (Blueprint $table) {
            $table->unsignedInteger('payment_provider_id')->nullable()->after('bank_id');
            $table->foreign('payment_provider_id')->references('id')->on('payment_providers')->onDelete('set null');
        });

        $this->linkExistingAccounts();
    }

    /**
     * Vincula las cuentas que ya existen con su proveedor.
     *
     * Solo por coincidencia exacta del nombre. Lo que no coincida se queda sin
     * proveedor a proposito: es justo el dato que el usuario tiene que corregir
     * (una cuenta llamada "PLINNN" no deberia existir), y adivinarlo lo
     * esconderia.
     */
    private function linkExistingAccounts()
    {
        $connection = DB::connection('tenant');

        $providers = $connection->table('payment_providers')
            ->get()
            ->keyBy(fn ($provider) => mb_strtolower($provider->description));

        foreach ($connection->table('bank_accounts')->where('type', '!=', 'bank')->get() as $account) {
            $provider = $providers[mb_strtolower(trim((string) $account->description))] ?? null;

            if ($provider) {
                $connection->table('bank_accounts')
                    ->where('id', $account->id)
                    ->update(['payment_provider_id' => $provider->id, 'type' => $provider->type]);
            }
        }
    }

    public function down()
    {
        Schema::table('bank_accounts', function (Blueprint $table) {
            $table->dropForeign(['payment_provider_id']);
            $table->dropColumn('payment_provider_id');
        });

        Schema::dropIfExists('payment_providers');
    }
}
