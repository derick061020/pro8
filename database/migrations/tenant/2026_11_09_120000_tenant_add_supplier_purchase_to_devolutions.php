<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Devolución a proveedor: el proveedor y la compra de origen quedaban solo en la observación.
 * Nulos para no afectar las devoluciones ya registradas.
 */
class TenantAddSupplierPurchaseToDevolutions extends Migration
{
    public function up()
    {
        Schema::table('devolutions', function (Blueprint $table) {
            if (!Schema::hasColumn('devolutions', 'supplier_id')) {
                $table->unsignedInteger('supplier_id')->nullable()->after('establishment_id');
                $table->foreign('supplier_id')->references('id')->on('persons');
            }
            if (!Schema::hasColumn('devolutions', 'purchase_id')) {
                $table->unsignedInteger('purchase_id')->nullable()->after('supplier_id');
                $table->foreign('purchase_id')->references('id')->on('purchases')->onDelete('set null');
            }
        });
    }

    public function down()
    {
        Schema::table('devolutions', function (Blueprint $table) {
            if (Schema::hasColumn('devolutions', 'purchase_id')) {
                $table->dropForeign(['purchase_id']);
                $table->dropColumn('purchase_id');
            }
            if (Schema::hasColumn('devolutions', 'supplier_id')) {
                $table->dropForeign(['supplier_id']);
                $table->dropColumn('supplier_id');
            }
        });
    }
}
