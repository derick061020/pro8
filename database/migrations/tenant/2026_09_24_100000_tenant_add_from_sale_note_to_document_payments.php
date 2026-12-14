<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/**
 * Pago de un comprobante que repite lo ya cobrado en una nota de venta.
 *
 * Finanzas sigue el dinero en el comprobante (excluye la nota convertida); la
 * caja lo registra en la nota, que es donde entró. Con esta marca el libro no
 * lo cuenta dos veces.
 */
class TenantAddFromSaleNoteToDocumentPayments extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('document_payments', 'from_sale_note')) {
            Schema::table('document_payments', function (Blueprint $table) {
                $table->boolean('from_sale_note')->default(false)->after('payment_received');
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('document_payments', 'from_sale_note')) {
            Schema::table('document_payments', function (Blueprint $table) {
                $table->dropColumn('from_sale_note');
            });
        }
    }
}
