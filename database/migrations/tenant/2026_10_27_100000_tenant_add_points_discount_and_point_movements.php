<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Sistema de puntos: descuento por puntos (conversión global y check por producto) y kardex de puntos.
 *
 * El saldo de cada cliente sigue en persons.accumulated_points; point_movements es el registro
 * informativo de cada cambio. Se crea un movimiento "saldo_inicial" por cada cliente con puntos.
 */
return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasColumn('configurations', 'points_discount_amount')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->decimal('points_discount_points', 12, 2)->default(1)->comment('X puntos...');
                $table->decimal('points_discount_amount', 12, 2)->default(0)->comment('...equivalen a S/ Y; 0 deshabilita el canje');
                $table->decimal('points_discount_minimum', 12, 2)->default(0)->comment('minimo de puntos para canjear');
                $table->decimal('points_discount_max_percent', 5, 2)->default(100)->comment('tope del descuento por venta (% del total)');
            });
        }

        if (!Schema::hasColumn('items', 'allow_points_discount')) {
            Schema::table('items', function (Blueprint $table) {
                $table->boolean('allow_points_discount')->default(false)->comment('permite descuento por puntos');
            });
        }

        if (!Schema::hasTable('point_movements')) {
            Schema::create('point_movements', function (Blueprint $table) {
                $table->increments('id');
                $table->unsignedInteger('person_id');
                $table->string('type', 30)->comment('acumulacion | canje | reversion_acumulacion | reversion_canje | ajuste_manual | saldo_inicial');
                $table->decimal('points', 14, 2);
                $table->decimal('balance', 14, 2)->comment('saldo del cliente despues del movimiento');
                $table->decimal('amount', 12, 2)->nullable()->comment('equivalencia en soles del canje');
                $table->string('source_type')->nullable();
                $table->unsignedBigInteger('source_id')->nullable();
                $table->unsignedInteger('affected_document_id')->nullable()->comment('documento afectado por una nota de credito');
                $table->unsignedInteger('user_id')->nullable();
                $table->unsignedInteger('establishment_id')->nullable();
                $table->string('reason')->nullable();
                $table->timestamps();

                $table->index('person_id');
                $table->index(['source_type', 'source_id']);
                $table->index('affected_document_id');
            });

            $now = now();
            DB::connection('tenant')->table('persons')
                ->where('accumulated_points', '<>', 0)
                ->select('id', 'accumulated_points')
                ->orderBy('id')
                ->chunk(500, function ($persons) use ($now) {
                    DB::connection('tenant')->table('point_movements')->insert($persons->map(function ($person) use ($now) {
                        return [
                            'person_id' => $person->id,
                            'type' => 'saldo_inicial',
                            'points' => $person->accumulated_points,
                            'balance' => $person->accumulated_points,
                            'reason' => 'Saldo al implementar el kardex de puntos',
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];
                    })->all());
                });
        }
    }

    public function down()
    {
        Schema::dropIfExists('point_movements');

        if (Schema::hasColumn('items', 'allow_points_discount')) {
            Schema::table('items', function (Blueprint $table) {
                $table->dropColumn('allow_points_discount');
            });
        }

        if (Schema::hasColumn('configurations', 'points_discount_amount')) {
            Schema::table('configurations', function (Blueprint $table) {
                $table->dropColumn([
                    'points_discount_points',
                    'points_discount_amount',
                    'points_discount_minimum',
                    'points_discount_max_percent',
                ]);
            });
        }
    }
};
