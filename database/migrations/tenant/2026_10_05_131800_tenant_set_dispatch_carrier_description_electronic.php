<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class TenantSetDispatchCarrierDescriptionElectronic extends Migration
{
    /**
     * El título de la guía de remisión transportista sale del catálogo y lo
     * imprimen todas las plantillas (A4, ticket y 58 mm).
     *
     * @return void
     */
    public function up()
    {
        DB::table('cat_document_types')->where('id', '31')
            ->update(['description' => 'GUÍA DE REMISIÓN TRANSPORTISTA ELECTRÓNICA']);
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::table('cat_document_types')->where('id', '31')
            ->update(['description' => 'GUÍA DE REMISIÓN TRANSPORTISTA']);
    }
}
