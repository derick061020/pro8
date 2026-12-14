<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/**
 * Pago de un comprobante que aplica un adelanto ya cobrado en una cotizacion.
 *
 * El adelanto se mantiene en el comprobante para calcular su saldo, pero el
 * dinero ya fue registrado por quotation_payments y no debe volver a Caja.
 */
class TenantAddFromQuotationToDocumentPayments extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('document_payments', 'from_quotation')) {
            Schema::table('document_payments', function (Blueprint $table) {
                $table->boolean('from_quotation')->default(false)->after('from_sale_note');
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('document_payments', 'from_quotation')) {
            Schema::table('document_payments', function (Blueprint $table) {
                $table->dropColumn('from_quotation');
            });
        }
    }
}
