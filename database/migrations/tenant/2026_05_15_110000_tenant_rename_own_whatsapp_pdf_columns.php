<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Nuestro envío de comprobantes por WhatsApp (Evolution, PDF adjunto) usaba en
 * pro8 las columnas evolution_url/api_key/instance/enabled/message. pro9 trae su
 * propio bot de WhatsApp con columnas del mismo nombre (y migraciones que las
 * crean sin comprobar y que borran evolution_url). Antes de que corran, las
 * nuestras pasan a wapdf_* conservando sus valores.
 *
 * Se reconoce que son las nuestras por evolution_api_key (pro9 usa evolution_apikey).
 * Fecha anterior a 2026_05_15_120000 a propósito.
 */
return new class extends Migration
{
    private const RENAMES = [
        'evolution_url'     => ['wapdf_url', 'VARCHAR(255) NULL'],
        'evolution_api_key' => ['wapdf_api_key', 'TEXT NULL'],
        'evolution_instance'=> ['wapdf_instance', 'VARCHAR(100) NULL'],
        'evolution_enabled' => ['wapdf_enabled', 'TINYINT(1) NOT NULL DEFAULT 0'],
        'evolution_message' => ['wapdf_message', 'TEXT NULL'],
    ];

    public function up()
    {
        if (!Schema::hasColumn('configurations', 'evolution_api_key')) {
            return;
        }

        foreach (self::RENAMES as $from => [$to, $type]) {
            if (Schema::hasColumn('configurations', $from) && !Schema::hasColumn('configurations', $to)) {
                DB::statement("ALTER TABLE configurations CHANGE `{$from}` `{$to}` {$type}");
            }
        }
    }

    public function down()
    {
        // Sin vuelta atrás: las columnas evolution_* pasan a ser del bot de pro9.
    }
};
