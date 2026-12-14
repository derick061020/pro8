<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * El número de préstamo bancario pasa de INT a VARCHAR para admitir códigos
 * del banco como "PR-2026-0145". Con INT, guardar letras daba "Server Error".
 *
 * Los datos existentes se conservan: MySQL/MariaDB convierte cada entero a su
 * texto (145 -> "145"). También queda nullable, porque el formulario no exige
 * número para todos los tipos de préstamo.
 */
return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasTable('bank_loans') || !Schema::hasColumn('bank_loans', 'number')) {
            return;
        }

        DB::statement('ALTER TABLE `bank_loans` MODIFY `number` VARCHAR(50) NULL');
    }

    public function down()
    {
        if (!Schema::hasTable('bank_loans') || !Schema::hasColumn('bank_loans', 'number')) {
            return;
        }

        // Solo se puede volver a INT si todos los valores son numéricos; si no,
        // se perderían datos, así que se deja la columna como texto.
        $hasText = DB::table('bank_loans')
            ->whereNotNull('number')
            ->whereRaw("`number` NOT REGEXP '^[0-9]+$'")
            ->exists();

        if ($hasText) {
            return;
        }

        DB::table('bank_loans')->whereNull('number')->update(['number' => '0']);
        DB::statement('ALTER TABLE `bank_loans` MODIFY `number` INT(11) NOT NULL');
    }
};
