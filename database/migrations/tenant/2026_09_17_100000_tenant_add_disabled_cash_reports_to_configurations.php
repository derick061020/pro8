<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/**
 * Qué reportes de caja oculta el administrador.
 *
 * Lista de tipos del catálogo (CashReportRegistry). Vacía o nula = todos
 * visibles, así que a los clientes actuales no les cambia nada.
 */
class TenantAddDisabledCashReportsToConfigurations extends Migration
{
    public function up()
    {
        Schema::table('configurations', function (Blueprint $table) {
            $table->json('disabled_cash_reports')->nullable()->after('available_cash_report_seller');
        });
    }

    public function down()
    {
        Schema::table('configurations', function (Blueprint $table) {
            $table->dropColumn('disabled_cash_reports');
        });
    }
}
