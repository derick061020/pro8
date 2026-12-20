<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Asistente de WhatsApp del hotel (bot con IA para huéspedes, pedido de Junior 19/12/2026).
 *
 *  - configurations.hotel_bot_settings: opciones del asistente (JSON; la API key va cifrada).
 *  - hotel_bot_chats: una fila por chat de WhatsApp (pausa por atención humana, contexto).
 *  - hotel_bot_messages: lo que escribió el cliente y lo que respondió el asistente.
 *  - hotel_bot_contacts: contactos guardados del teléfono del hotel (el asistente no les responde).
 */
return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('configurations', 'hotel_bot_settings')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->longText('hotel_bot_settings')->nullable();
            });
        }

        if (!Schema::hasTable('hotel_bot_chats')) {
            Schema::create('hotel_bot_chats', function (Blueprint $table) {
                $table->increments('id');
                $table->string('jid', 80)->unique();
                $table->string('phone', 20)->nullable()->index();
                $table->string('name', 150)->nullable();
                $table->unsignedInteger('person_id')->nullable();
                $table->unsignedInteger('hotel_rent_id')->nullable();
                $table->boolean('excluded')->default(false);
                $table->timestamp('paused_until')->nullable();
                $table->string('pause_reason', 120)->nullable();
                $table->text('context')->nullable();
                $table->timestamp('last_in_at')->nullable();
                $table->timestamp('last_out_at')->nullable();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('hotel_bot_messages')) {
            Schema::create('hotel_bot_messages', function (Blueprint $table) {
                $table->increments('id');
                $table->unsignedInteger('hotel_bot_chat_id')->index();
                // in = cliente, out = asistente, human = recepción desde el teléfono, note = dato interno
                $table->string('direction', 10);
                $table->string('type', 20)->default('text');
                $table->text('body')->nullable();
                $table->string('message_id', 80)->nullable()->index();
                $table->boolean('processed')->default(false);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('hotel_bot_contacts')) {
            Schema::create('hotel_bot_contacts', function (Blueprint $table) {
                $table->increments('id');
                $table->string('phone', 20)->nullable()->index();
                $table->string('jid', 80)->nullable()->index();
                $table->string('name', 150)->nullable();
                $table->string('source', 20)->default('whatsapp');
                $table->timestamps();
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('hotel_bot_contacts');
        Schema::dropIfExists('hotel_bot_messages');
        Schema::dropIfExists('hotel_bot_chats');
        if (Schema::hasColumn('configurations', 'hotel_bot_settings')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn('hotel_bot_settings');
            });
        }
    }
};
