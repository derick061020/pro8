<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * La caja guarda la sucursal en la que se abrio.
 *
 * Hasta ahora se deducia del usuario, y la sucursal de un usuario se edita: al
 * mover un cajero de sucursal, todas sus cajas pasadas se mudaban con el en
 * cualquier reporte. Una caja es de la sucursal donde estuvo el dinero, y eso
 * no cambia despues.
 *
 * Las cajas existentes se completan con la sucursal actual de su usuario, que
 * es lo unico disponible: si algun cajero ya habia cambiado de sucursal, esas
 * cajas antiguas quedan con la sucursal de hoy.
 */
class TenantAddEstablishmentToCash extends Migration
{
    public function up()
    {
        Schema::connection('tenant')->table('cash', function (Blueprint $table) {
            $table->unsignedInteger('establishment_id')->nullable()->after('user_id');
            $table->foreign('establishment_id')->references('id')->on('establishments')->onDelete('set null');
        });

        // Solo sucursales que existen: un usuario con un id huerfano dejaria la
        // clave foranea rota.
        DB::connection('tenant')->statement('
            UPDATE cash
            INNER JOIN users ON users.id = cash.user_id
            INNER JOIN establishments ON establishments.id = users.establishment_id
            SET cash.establishment_id = users.establishment_id
            WHERE cash.establishment_id IS NULL
        ');
    }

    public function down()
    {
        Schema::connection('tenant')->table('cash', function (Blueprint $table) {
            $table->dropForeign(['establishment_id']);
            $table->dropColumn('establishment_id');
        });
    }
}
