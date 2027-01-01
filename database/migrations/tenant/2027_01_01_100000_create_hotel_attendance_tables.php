<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Asistencia del personal (Junior 01/01/2027): trabajadores con PIN y horario, sus marcas
 * de entrada/salida y las PCs de recepción autorizadas para marcar.
 */
class CreateHotelAttendanceTables extends Migration
{
    public function up()
    {
        if (!Schema::hasTable('hotel_staff')) {
            Schema::create('hotel_staff', function (Blueprint $table) {
                $table->increments('id');
                $table->string('name', 150);
                $table->unsignedInteger('establishment_id')->nullable();
                $table->string('pin_hash', 100);
                $table->time('start_time')->default('08:00:00');
                $table->time('end_time')->default('17:00:00');
                $table->unsignedSmallInteger('tolerance_minutes')->default(10);
                // días que trabaja: 1 = lunes … 7 = domingo
                $table->string('work_days', 20)->default('1,2,3,4,5,6,7');
                $table->boolean('active')->default(true);
                $table->timestamps();
            });
        }
        if (!Schema::hasTable('hotel_attendances')) {
            Schema::create('hotel_attendances', function (Blueprint $table) {
                $table->bigIncrements('id');
                $table->unsignedInteger('hotel_staff_id')->index();
                $table->unsignedInteger('establishment_id')->nullable();
                $table->string('type', 5); // in | out
                $table->timestamp('marked_at')->nullable()->index();
                $table->unsignedInteger('device_id')->nullable();
                $table->string('ip', 45)->nullable();
                $table->unsignedInteger('edited_by')->nullable();
                $table->string('note', 190)->nullable();
                $table->timestamps();
            });
        }
        if (!Schema::hasTable('hotel_attendance_devices')) {
            Schema::create('hotel_attendance_devices', function (Blueprint $table) {
                $table->increments('id');
                $table->string('label', 100);
                $table->string('token_hash', 64)->unique();
                $table->unsignedInteger('establishment_id')->nullable();
                $table->unsignedInteger('created_by')->nullable();
                $table->timestamp('last_used_at')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('hotel_attendance_devices');
        Schema::dropIfExists('hotel_attendances');
        Schema::dropIfExists('hotel_staff');
    }
}
