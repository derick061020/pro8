<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Una sola restricción para no vender por debajo del precio de compra.
 *
 * Había dos opciones: condition_sale_purchase_price_to_item (POS, factura y boleta)
 * y validate_purchase_sale_unit_price (factura, boleta y nota de venta). Queda la
 * primera, que ahora cubre todas las ventas. Quien tenía activa solo la segunda la
 * conserva en la unificada.
 *
 * validate_purchase_sale_unit_price no se borra: el sistema deja de usarla, pero
 * guarda el valor original de cada empresa por si hay que dar marcha atrás.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::connection('tenant')->table('configurations')
            ->where('validate_purchase_sale_unit_price', true)
            ->update(['condition_sale_purchase_price_to_item' => true]);
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        // No se puede saber si condition_sale_purchase_price_to_item ya estaba activa
        // antes de up(); validate_purchase_sale_unit_price conserva su valor intacto.
    }
};
