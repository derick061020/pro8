<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Índices por fecha de emisión para el dashboard y los reportes por rango.
 *
 * documents ya tenía índice en date_of_issue; sale_notes, purchases y expenses no,
 * así que cada suma por periodo (KPIs, flujo de caja, compras) recorría la tabla entera.
 * Solo se crea si la tabla no tiene ya un índice que empiece por date_of_issue.
 */
return new class extends Migration
{
    private $tables = ['sale_notes', 'purchases', 'expenses'];

    public function up()
    {
        foreach ($this->tables as $table) {
            if (!Schema::hasTable($table) || !Schema::hasColumn($table, 'date_of_issue')) {
                continue;
            }

            if ($this->hasDateOfIssueIndex($table)) {
                continue;
            }

            Schema::table($table, function (Blueprint $blueprint) use ($table) {
                $blueprint->index('date_of_issue', "{$table}_date_of_issue_index");
            });
        }
    }

    public function down()
    {
        foreach ($this->tables as $table) {
            if (!Schema::hasTable($table)) {
                continue;
            }

            $exists = DB::select("SHOW INDEX FROM `{$table}` WHERE Key_name = ?", ["{$table}_date_of_issue_index"]);

            if ($exists) {
                Schema::table($table, function (Blueprint $blueprint) use ($table) {
                    $blueprint->dropIndex("{$table}_date_of_issue_index");
                });
            }
        }
    }

    private function hasDateOfIssueIndex($table)
    {
        $indexes = DB::select("SHOW INDEX FROM `{$table}` WHERE Column_name = 'date_of_issue' AND Seq_in_index = 1");

        return count($indexes) > 0;
    }
};
