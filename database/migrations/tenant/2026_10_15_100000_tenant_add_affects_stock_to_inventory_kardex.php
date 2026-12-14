<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Ledger de stock: cada fila de kardex guarda si movió item_warehouse.stock y de qué línea
 * del documento salió, para que el reporte y las reversiones no tengan que deducirlo.
 *
 * affects_stock NULL = fila histórica (anterior a esta migración): se resuelve con las reglas antiguas.
 */
return new class extends Migration
{
    public function up()
    {
        Schema::table('inventory_kardex', function (Blueprint $table) {
            if (!Schema::hasColumn('inventory_kardex', 'affects_stock')) {
                $table->boolean('affects_stock')->nullable()->after('quantity');
            }
            if (!Schema::hasColumn('inventory_kardex', 'line_id')) {
                $table->unsignedBigInteger('line_id')->nullable()->after('affects_stock');
                $table->index(['inventory_kardexable_type', 'inventory_kardexable_id', 'line_id'], 'inventory_kardex_line_index');
            }
        });

        // El saldo del reporte se redondeaba a 2 decimales y fallaba desde 1 000 000
        if (Schema::hasTable('temporary_kardex_records')) {
            Schema::table('temporary_kardex_records', function (Blueprint $table) {
                $table->decimal('balance', 20, 6)->nullable()->change();
            });
        }
    }

    public function down()
    {
        Schema::table('inventory_kardex', function (Blueprint $table) {
            if (Schema::hasColumn('inventory_kardex', 'line_id')) {
                $table->dropIndex('inventory_kardex_line_index');
                $table->dropColumn('line_id');
            }
            if (Schema::hasColumn('inventory_kardex', 'affects_stock')) {
                $table->dropColumn('affects_stock');
            }
        });

        if (Schema::hasTable('temporary_kardex_records')) {
            Schema::table('temporary_kardex_records', function (Blueprint $table) {
                $table->decimal('balance')->nullable()->change();
            });
        }
    }
};
