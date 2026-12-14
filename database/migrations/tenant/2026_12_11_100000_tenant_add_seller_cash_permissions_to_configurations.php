<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/**
 * Permisos del vendedor en caja.
 *
 * - seller_does_cash_count: el vendedor puede hacer el arqueo y cerrar su caja.
 *   Apagado, solo el administrador cierra.
 * - seller_can_view_cash_balances: el vendedor ve el saldo inicial, el
 *   efectivo teórico y el total teórico en el listado de cajas.
 *
 * Ambos nacen encendidos: a los clientes actuales no les cambia nada.
 */
class TenantAddSellerCashPermissionsToConfigurations extends Migration
{
    public function up()
    {
        Schema::table('configurations', function (Blueprint $table) {
            if (!Schema::hasColumn('configurations', 'seller_does_cash_count')) {
                $table->boolean('seller_does_cash_count')->default(true)->after('available_cash_report_seller');
            }
            if (!Schema::hasColumn('configurations', 'seller_can_view_cash_balances')) {
                $table->boolean('seller_can_view_cash_balances')->default(true)->after('seller_does_cash_count');
            }
        });
    }

    public function down()
    {
        Schema::table('configurations', function (Blueprint $table) {
            $table->dropColumn(['seller_does_cash_count', 'seller_can_view_cash_balances']);
        });
    }
}
