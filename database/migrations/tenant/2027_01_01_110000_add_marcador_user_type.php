<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** Tipo de usuario "marcador": solo abre la pantalla de marcar asistencia (Junior 01/01/2027). */
class AddMarcadorUserType extends Migration
{
    public function up()
    {
        DB::connection('tenant')->statement("ALTER TABLE users MODIFY type ENUM('admin','seller','limpiador','integrator','marcador') NOT NULL DEFAULT 'admin'");
    }

    public function down()
    {
        DB::connection('tenant')->statement("UPDATE users SET type = 'seller' WHERE type = 'marcador'");
        DB::connection('tenant')->statement("ALTER TABLE users MODIFY type ENUM('admin','seller','limpiador','integrator') NOT NULL DEFAULT 'admin'");
    }
}
