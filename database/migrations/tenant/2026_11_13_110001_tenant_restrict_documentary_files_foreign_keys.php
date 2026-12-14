<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Los expedientes de Trámite documentario ya no se borran en cascada.
 *
 * Con ON DELETE CASCADE, eliminar un tipo de trámite, un cliente o un usuario
 * borraba en silencio todos sus expedientes. Con RESTRICT la base de datos
 * rechaza ese borrado; los controladores avisan con un mensaje claro.
 *
 * No toca datos: solo cambia la regla de borrado de tres claves foráneas
 * (solo si existen).
 */
return new class extends Migration
{
    /**
     * columna => [tabla referenciada, columna referenciada]
     */
    private $foreign_keys = [
        'documentary_process_id' => ['documentary_processes', 'id'],
        'person_id'              => ['persons', 'id'],
        'user_id'                => ['users', 'id'],
    ];

    private $table = 'documentary_files';

    public function up()
    {
        $this->changeDeleteRule('RESTRICT');
    }

    public function down()
    {
        $this->changeDeleteRule('CASCADE');
    }

    private function changeDeleteRule($rule)
    {
        $table = $this->table;
        if (!Schema::hasTable($table)) {
            return;
        }

        foreach ($this->foreign_keys as $column => [$referenced_table, $referenced_column]) {
            // El nombre puede variar entre empresas: se busca por columna.
            $constraint = DB::selectOne(
                'SELECT CONSTRAINT_NAME AS name FROM information_schema.KEY_COLUMN_USAGE
                  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
                    AND REFERENCED_TABLE_NAME = ?',
                [$table, $column, $referenced_table]
            );

            if (!$constraint) {
                continue;
            }

            $name = $constraint->name;
            DB::statement("ALTER TABLE `{$table}` DROP FOREIGN KEY `{$name}`");
            DB::statement(
                "ALTER TABLE `{$table}` ADD CONSTRAINT `{$name}` FOREIGN KEY (`{$column}`)
                 REFERENCES `{$referenced_table}` (`{$referenced_column}`) ON DELETE {$rule}"
            );
        }
    }
};
