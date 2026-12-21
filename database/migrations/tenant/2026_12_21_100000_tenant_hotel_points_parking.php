<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Hotel: puntos por estadía (se acumulan al dar salida y se canjean en el checkout) y cochera
 * (espacios de estacionamiento asignados a una estadía).
 */
return new class extends Migration
{
    public function up()
    {
        Schema::table('hotel_rents', function (Blueprint $table) {
            if (!Schema::hasColumn('hotel_rents', 'points_earned')) {
                $table->decimal('points_earned', 12, 2)->default(0);
            }
            if (!Schema::hasColumn('hotel_rents', 'points_redeemed')) {
                $table->decimal('points_redeemed', 12, 2)->default(0);
            }
            if (!Schema::hasColumn('hotel_rents', 'points_discount')) {
                $table->decimal('points_discount', 12, 2)->default(0);
            }
        });

        if (!Schema::hasTable('hotel_parking_spots')) {
            Schema::create('hotel_parking_spots', function (Blueprint $table) {
                $table->increments('id');
                $table->unsignedInteger('establishment_id')->nullable()->index();
                $table->string('name', 30);
                $table->unsignedInteger('position')->default(0);
                $table->boolean('active')->default(true);
                $table->unsignedInteger('hotel_rent_id')->nullable()->index();
                $table->string('license_plate', 20)->nullable();
                $table->string('vehicle', 60)->nullable();
                $table->timestamp('assigned_at')->nullable();
                $table->unsignedInteger('assigned_by')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('hotel_parking_spots');
        Schema::table('hotel_rents', function (Blueprint $table) {
            foreach (['points_earned', 'points_redeemed', 'points_discount'] as $column) {
                if (Schema::hasColumn('hotel_rents', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
