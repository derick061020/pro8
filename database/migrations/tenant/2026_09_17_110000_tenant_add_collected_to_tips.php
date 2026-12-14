<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/**
 * Si la propina se cobró junto con la venta o solo quedó anotada.
 *
 * Hasta ahora el reporte de caja lo deducía del exceso de pago. Nulo en las
 * propinas anteriores a esta columna: para ellas se mantiene la deducción.
 */
class TenantAddCollectedToTips extends Migration
{
    public function up()
    {
        Schema::table('tips', function (Blueprint $table) {
            $table->boolean('collected')->nullable()->after('total');
        });
    }

    public function down()
    {
        Schema::table('tips', function (Blueprint $table) {
            $table->dropColumn('collected');
        });
    }
}
