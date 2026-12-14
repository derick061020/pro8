<?php

use App\Models\Tenant\Document;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TenantAddCorrelativeIndexToDocuments extends Migration
{
    /**
     * Índice del correlativo: resuelve "último número de la serie" leyendo una
     * sola entrada en vez de recorrer todos los comprobantes de la serie, y
     * permite leerlo con bloqueo sin tocar comprobantes de otras series.
     *
     * @return void
     */
    public function up()
    {
        if ($this->hasIndex()) {
            return;
        }

        Schema::table('documents', function (Blueprint $table) {
            $table->index(
                ['soap_type_id', 'document_type_id', 'series', 'number'],
                Document::CORRELATIVE_INDEX
            );
        });
    }

    /**
     * @return void
     */
    public function down()
    {
        if (!$this->hasIndex()) {
            return;
        }

        Schema::table('documents', function (Blueprint $table) {
            $table->dropIndex(Document::CORRELATIVE_INDEX);
        });
    }

    private function hasIndex()
    {
        return !empty(DB::connection('tenant')->select(
            'SHOW INDEX FROM `documents` WHERE Key_name = ?',
            [Document::CORRELATIVE_INDEX]
        ));
    }
}
