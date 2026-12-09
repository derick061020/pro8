<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Texto que acompaña al PDF enviado por WhatsApp (Configuración → WhatsApp).
 * Vacío = texto predeterminado (WhatsappEvolutionController::DEFAULT_MESSAGE).
 */
return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('configurations', 'evolution_message')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->text('evolution_message')->nullable();
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('configurations', 'evolution_message')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn('evolution_message');
            });
        }
    }
};
