<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Número de WhatsApp propio por sucursal (Junior 31/12): instancia de Evolution de la
 * sucursal y, en la bandeja, por qué número escribió cada cliente.
 */
class TenantWhatsappPerEstablishment extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('establishments', 'wapdf_instance')) {
            Schema::table('establishments', function (Blueprint $table) {
                $table->string('wapdf_instance', 60)->nullable();
            });
        }
        if (Schema::hasTable('hotel_bot_chats') && !Schema::hasColumn('hotel_bot_chats', 'wa_instance')) {
            Schema::table('hotel_bot_chats', function (Blueprint $table) {
                $table->string('wa_instance', 60)->nullable()->index();
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('establishments', 'wapdf_instance')) {
            Schema::table('establishments', function (Blueprint $table) {
                $table->dropColumn('wapdf_instance');
            });
        }
        if (Schema::hasTable('hotel_bot_chats') && Schema::hasColumn('hotel_bot_chats', 'wa_instance')) {
            Schema::table('hotel_bot_chats', function (Blueprint $table) {
                $table->dropColumn('wa_instance');
            });
        }
    }
}
