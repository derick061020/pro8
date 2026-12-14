<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class TenantSetDispatchSenderDescriptionElectronic extends Migration
{
    /**
     * El título de la guía de remisión remitente sale del catálogo y lo
     * imprimen todas las plantillas (A4, ticket y 58 mm).
     *
     * @return void
     */
    public function up()
    {
        DB::table('cat_document_types')->where('id', '09')
            ->update(['description' => 'GUIA DE REMISIÓN REMITENTE ELECTRÓNICA']);
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::table('cat_document_types')->where('id', '09')
            ->update(['description' => 'GUIA DE REMISIÓN REMITENTE']);
    }
}
