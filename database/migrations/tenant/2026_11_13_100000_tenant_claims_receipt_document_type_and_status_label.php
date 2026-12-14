<?php

// ClaimsBook — tipo de comprobante elegido por el reclamante y errata del estado "Leído"

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TenantClaimsReceiptDocumentTypeAndStatusLabel extends Migration
{
    public function up()
    {
        if (Schema::hasTable('claims') && !Schema::hasColumn('claims', 'receipt_document_type')) {
            Schema::table('claims', function (Blueprint $table) {
                // Catálogo 01 de SUNAT: 01 Factura, 03 Boleta, 07 NC, 08 ND. El formulario lo
                // enviaba pero no se guardaba.
                $table->string('receipt_document_type', 2)->nullable()->after('receipt_currency');
            });
        }

        if (Schema::hasTable('status_claims')) {
            DB::table('status_claims')->where('description', 'Leido')->update(['description' => 'Leído']);
        }
    }

    public function down()
    {
        if (Schema::hasTable('claims') && Schema::hasColumn('claims', 'receipt_document_type')) {
            Schema::table('claims', function (Blueprint $table) {
                $table->dropColumn('receipt_document_type');
            });
        }

        if (Schema::hasTable('status_claims')) {
            DB::table('status_claims')->where('description', 'Leído')->update(['description' => 'Leido']);
        }
    }
}
