<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * WhatsApp por Evolution API con PDF adjunto (propio): servidor, API key
 * (cifrada), instancia de la empresa (se conecta con QR en Configuración →
 * WhatsApp) y si está activo. Prefijo wapdf_ para no chocar con el bot de pro9.
 */
return new class extends Migration
{
    public function up()
    {
        Schema::table('configurations', function (Blueprint $table) {
            if (!Schema::hasColumn('configurations', 'wapdf_url')) {
                $table->string('wapdf_url')->nullable();
            }
            if (!Schema::hasColumn('configurations', 'wapdf_api_key')) {
                $table->text('wapdf_api_key')->nullable();
            }
            if (!Schema::hasColumn('configurations', 'wapdf_instance')) {
                $table->string('wapdf_instance', 100)->nullable();
            }
            if (!Schema::hasColumn('configurations', 'wapdf_enabled')) {
                $table->boolean('wapdf_enabled')->default(false);
            }
        });
    }

    public function down()
    {
        Schema::table('configurations', function (Blueprint $table) {
            foreach (['wapdf_url', 'wapdf_api_key', 'wapdf_instance', 'wapdf_enabled'] as $column) {
                if (Schema::hasColumn('configurations', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
