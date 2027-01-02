<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Refrigerio por trabajador: se descuenta de las horas del día (Junior 02/01/2027). */
class AddBreakMinutesToHotelStaff extends Migration
{
    public function up()
    {
        if (Schema::hasTable('hotel_staff') && !Schema::hasColumn('hotel_staff', 'break_minutes')) {
            Schema::table('hotel_staff', function (Blueprint $table) {
                $table->unsignedSmallInteger('break_minutes')->default(60)->after('tolerance_minutes');
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('hotel_staff', 'break_minutes')) {
            Schema::table('hotel_staff', function (Blueprint $table) {
                $table->dropColumn('break_minutes');
            });
        }
    }
}
