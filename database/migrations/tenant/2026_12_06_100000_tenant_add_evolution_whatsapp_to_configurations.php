<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * WhatsApp por Evolution API: servidor, API key (cifrada), instancia del
 * cliente (se conecta con QR en Configuración → WhatsApp) y si está activo.
 */
return new class extends Migration
{
    private const COLUMNS = ['evolution_url', 'evolution_api_key', 'evolution_instance', 'evolution_enabled'];

    public function up()
    {
        Schema::table('configurations', function (Blueprint $table) {
            if (!Schema::hasColumn('configurations', 'evolution_url')) {
                $table->string('evolution_url')->nullable();
            }
            if (!Schema::hasColumn('configurations', 'evolution_api_key')) {
                $table->text('evolution_api_key')->nullable();
            }
            if (!Schema::hasColumn('configurations', 'evolution_instance')) {
                $table->string('evolution_instance', 100)->nullable();
            }
            if (!Schema::hasColumn('configurations', 'evolution_enabled')) {
                $table->boolean('evolution_enabled')->default(false);
            }
        });
    }

    public function down()
    {
        Schema::table('configurations', function (Blueprint $table) {
            foreach (self::COLUMNS as $column) {
                if (Schema::hasColumn('configurations', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
