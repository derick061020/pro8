<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Relación "código del proveedor → producto propio" para la importación de compras por XML.
 *
 * El XML de una factura trae el código interno del proveedor (SellersItemIdentification),
 * que solo es único para ese proveedor. Cuando el usuario confirma o crea el producto de
 * una línea se guarda aquí, y la siguiente factura del mismo proveedor se cruza sola.
 */
return new class extends Migration
{
    public function up()
    {
        if (Schema::hasTable('supplier_item_codes')) {
            return;
        }

        Schema::create('supplier_item_codes', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('person_id');
            $table->string('supplier_code', 100);
            $table->unsignedInteger('item_id');
            // Presentación con la que el proveedor vende (caja x 12...): multiplica el stock
            $table->unsignedInteger('item_unit_type_id')->nullable();
            $table->timestamps();

            $table->unique(['person_id', 'supplier_code']);
            $table->index('item_id');
            $table->foreign('person_id')->references('id')->on('persons')->onDelete('cascade');
            $table->foreign('item_id')->references('id')->on('items')->onDelete('cascade');
            $table->foreign('item_unit_type_id')->references('id')->on('item_unit_types')->onDelete('set null');
        });
    }

    public function down()
    {
        Schema::dropIfExists('supplier_item_codes');
    }
};
