<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Orden explicito del catalogo de metodos de pago.
 *
 * El listado se ordenaba por el codigo (char(2)), que tiene huecos: los codigos
 * son identificadores internos referenciados por 26 tablas y literales por todo
 * el codigo ('01' efectivo, '04' transferencia, ['05','08','09'] credito), asi
 * que renumerarlos para taparlos romperia caja y credito.
 *
 * Se separa una cosa de la otra: el codigo queda como identificador y el orden
 * pasa a esta columna, que si se puede mover sin consecuencias.
 */
class TenantAddSortOrderToPaymentMethods extends Migration
{
    public function up()
    {
        Schema::connection('tenant')->table('payment_method_types', function (Blueprint $table) {
            $table->unsignedInteger('sort_order')->default(0)->after('description');
        });

        // Se siembra con el orden que el usuario ya ve, para que la lista no le
        // baile: lo unico que cambia es que deja de tener huecos.
        $position = 10;

        foreach (DB::connection('tenant')->table('payment_method_types')->orderBy('id')->pluck('id') as $id) {
            DB::connection('tenant')->table('payment_method_types')
                ->where('id', $id)
                ->update(['sort_order' => $position]);

            $position += 10;
        }
    }

    public function down()
    {
        Schema::connection('tenant')->table('payment_method_types', function (Blueprint $table) {
            $table->dropColumn('sort_order');
        });
    }
}
