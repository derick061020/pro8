<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class RenameApp2GeneratorModule extends Migration
{
    public function up()
    {
        DB::connection('system')->table('modules')
            ->where('value', 'app_2_generator')
            ->update(['description' => 'Generador APP 4.1']);
    }

    public function down()
    {
        DB::connection('system')->table('modules')
            ->where('value', 'app_2_generator')
            ->update(['description' => 'Generador APP 2.0']);
    }
}
