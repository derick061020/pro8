<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Hotel, mejoras pedidas por Junior (2026-12-16):
 *  - configurations.hotel_settings: opciones del hotel en JSON (hora de salida normal,
 *    aviso de caja abierta, envíos por WhatsApp: comprobante al salir, recordatorios y
 *    aviso a limpieza). Vacío = valores por defecto (HotelSettingsController::DEFAULTS).
 *  - hotel_rate_rules: tarifas automáticas por temporada o por días de la semana.
 *  - hotel_whatsapp_logs: mensajes automáticos ya enviados (para no repetirlos).
 */
return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('configurations', 'hotel_settings')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->text('hotel_settings')->nullable();
            });
        }

        if (!Schema::hasTable('hotel_rate_rules')) {
            Schema::create('hotel_rate_rules', function (Blueprint $table) {
                $table->increments('id');
                $table->string('name', 100);
                // weekdays: días de la semana (0=domingo … 6=sábado); season: rango de fechas
                $table->string('type', 20)->default('weekdays');
                $table->string('weekdays', 40)->nullable();
                $table->date('date_from')->nullable();
                $table->date('date_to')->nullable();
                // fixed: precio fijo por noche; amount: suma/resta soles; percent: % sobre la tarifa
                $table->string('mode', 20)->default('percent');
                $table->decimal('value', 12, 2)->default(0);
                $table->unsignedInteger('hotel_category_id')->nullable();
                $table->unsignedInteger('hotel_rate_id')->nullable();
                $table->unsignedInteger('priority')->default(0);
                $table->boolean('active')->default(true);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('hotel_whatsapp_logs')) {
            Schema::create('hotel_whatsapp_logs', function (Blueprint $table) {
                $table->increments('id');
                $table->string('type', 40);
                $table->unsignedInteger('hotel_rent_id')->nullable();
                $table->unsignedInteger('hotel_room_id')->nullable();
                $table->string('phone', 30)->nullable();
                $table->boolean('success')->default(false);
                $table->string('message', 500)->nullable();
                $table->timestamps();
                $table->index(['type', 'hotel_rent_id']);
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('hotel_whatsapp_logs');
        Schema::dropIfExists('hotel_rate_rules');
        if (Schema::hasColumn('configurations', 'hotel_settings')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn('hotel_settings');
            });
        }
    }
};
