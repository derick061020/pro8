<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Una nota de crédito sobre un comprobante generado desde notas de venta revierte los puntos
     * en esas notas de venta, que son las que los registraron.
     *
     * @return void
     */
    public function up()
    {
        if (!Schema::hasColumn('point_movements', 'affected_sale_note_id')) {
            Schema::table('point_movements', function (Blueprint $table) {
                $table->unsignedInteger('affected_sale_note_id')->nullable()->after('affected_document_id')
                    ->comment('nota de venta cuyos puntos revierte una nota de credito');
                $table->index('affected_sale_note_id');
            });
        }
    }

    /**
     * @return void
     */
    public function down()
    {
        if (Schema::hasColumn('point_movements', 'affected_sale_note_id')) {
            Schema::table('point_movements', function (Blueprint $table) {
                $table->dropIndex(['affected_sale_note_id']);
                $table->dropColumn('affected_sale_note_id');
            });
        }
    }
};
